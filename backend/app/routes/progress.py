import json
from typing import List

from fastapi import APIRouter, Depends
from pydantic import BaseModel, Field
from sqlmodel import Session, select

from ..auth_utils import get_current_user
from ..database import get_session
from ..models import LessonAttempt, LevelProgress, RecoveryDrillLog, SurveyResponse, TestSubmission, User
from .auth import ensure_default_levels

router = APIRouter(prefix="/api", tags=["progress"])


class AttemptRequest(BaseModel):
    lessonId: str
    levelId: int = Field(ge=1, le=4)
    score: int
    stars: int = Field(ge=0, le=3)
    hintsUsed: int = Field(ge=0)
    wrongAttempts: int = Field(ge=0)
    passed: bool
    livesRemaining: int = Field(ge=0, le=5)
    isCheckpoint: bool = False


class LivesUpdateRequest(BaseModel):
    levelId: int = Field(ge=1, le=4)
    livesRemaining: int = Field(ge=0, le=5)


class RecoveryDrillRequest(BaseModel):
    levelId: int = Field(ge=1, le=4)
    concepts: List[str] = Field(default_factory=list)
    passed: bool = True


def get_or_create_level(session: Session, user_id: str, level_id: int) -> LevelProgress:
    lp = session.exec(
        select(LevelProgress).where(LevelProgress.user_id == user_id, LevelProgress.level_id == level_id)
    ).first()
    if not lp:
        ensure_default_levels(session, user_id)
        lp = session.exec(
            select(LevelProgress).where(LevelProgress.user_id == user_id, LevelProgress.level_id == level_id)
        ).first()
    return lp


@router.get("/progress")
def get_progress(user: User = Depends(get_current_user), session: Session = Depends(get_session)):
    ensure_default_levels(session, user.id)
    levels = session.exec(
        select(LevelProgress).where(LevelProgress.user_id == user.id).order_by(LevelProgress.level_id)
    ).all()
    attempts = session.exec(select(LessonAttempt).where(LessonAttempt.user_id == user.id)).all()
    tests = session.exec(select(TestSubmission).where(TestSubmission.user_id == user.id)).all()
    surveys = session.exec(select(SurveyResponse).where(SurveyResponse.user_id == user.id)).all()

    best_by_lesson: dict[str, dict] = {}
    for a in attempts:
        prev = best_by_lesson.get(a.lesson_id)
        if not prev or a.score > prev["bestScore"] or (a.passed and not prev["passed"]):
            best_by_lesson[a.lesson_id] = {
                "lessonId": a.lesson_id,
                "levelId": a.level_id,
                "bestScore": max(a.score, prev["bestScore"]) if prev else a.score,
                "bestStars": max(a.stars, prev["bestStars"]) if prev else a.stars,
                "passed": bool(a.passed or (prev["passed"] if prev else False)),
            }

    tests_by_level: dict[int, dict] = {}
    for t in tests:
        entry = tests_by_level.setdefault(t.level_id, {})
        entry[t.phase] = {"score": t.score, "total": t.total_questions}

    survey_levels = [s.level_id for s in surveys]

    return {
        "levels": {
            lp.level_id: {
                "levelId": lp.level_id,
                "livesRemaining": lp.lives_remaining,
                "unlocked": lp.unlocked,
                "checkpointPassed": lp.checkpoint_passed,
            }
            for lp in levels
        },
        "lessons": best_by_lesson,
        "tests": tests_by_level,
        "completedSurveys": survey_levels,
    }


@router.post("/attempts")
def record_attempt(
    body: AttemptRequest,
    user: User = Depends(get_current_user),
    session: Session = Depends(get_session),
):
    attempt = LessonAttempt(
        user_id=user.id,
        lesson_id=body.lessonId,
        level_id=body.levelId,
        score=body.score,
        stars=body.stars,
        hints_used=body.hintsUsed,
        wrong_attempts=body.wrongAttempts,
        passed=body.passed,
    )
    session.add(attempt)

    lp = get_or_create_level(session, user.id, body.levelId)
    lp.lives_remaining = max(0, min(5, body.livesRemaining))
    if body.isCheckpoint and body.passed:
        lp.checkpoint_passed = True
        if body.levelId < 4:
            next_lp = get_or_create_level(session, user.id, body.levelId + 1)
            next_lp.unlocked = True
            session.add(next_lp)
    session.add(lp)
    session.commit()

    return {
        "ok": True,
        "attemptId": attempt.id,
        "livesRemaining": lp.lives_remaining,
        "checkpointPassed": lp.checkpoint_passed,
    }


@router.post("/lives")
def update_lives(
    body: LivesUpdateRequest,
    user: User = Depends(get_current_user),
    session: Session = Depends(get_session),
):
    lp = get_or_create_level(session, user.id, body.levelId)
    lp.lives_remaining = max(0, min(5, body.livesRemaining))
    session.add(lp)
    session.commit()
    return {"ok": True, "levelId": body.levelId, "livesRemaining": lp.lives_remaining}


@router.post("/recovery-drill")
def complete_recovery_drill(
    body: RecoveryDrillRequest,
    user: User = Depends(get_current_user),
    session: Session = Depends(get_session),
):
    restored = 3 if body.passed else 0
    log = RecoveryDrillLog(
        user_id=user.id,
        level_id=body.levelId,
        concepts_json=json.dumps(body.concepts),
        passed=body.passed,
        lives_restored=restored,
    )
    session.add(log)

    lp = get_or_create_level(session, user.id, body.levelId)
    if body.passed:
        lp.lives_remaining = max(lp.lives_remaining, 3)
        session.add(lp)
    session.commit()

    return {"ok": True, "livesRemaining": lp.lives_remaining, "livesRestored": restored}
