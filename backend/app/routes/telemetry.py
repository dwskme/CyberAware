import csv
import hmac
import io
import json
import os
import secrets
from typing import Any, List, Optional

from fastapi import APIRouter, Depends, Header, HTTPException, Response, status
from pydantic import BaseModel, Field
from sqlmodel import Session, select

from ..auth_utils import get_current_user
from ..database import get_session
from ..models import LessonAttempt, RecoveryDrillLog, SurveyResponse, TestSubmission, User

router = APIRouter(prefix="/api", tags=["telemetry"])

def _load_export_key() -> str:
    """Use CYBERAWARE_EXPORT_KEY if set; otherwise generate a random key for this run.

    The key is never sent to the browser. When it is generated, it is printed to the
    backend console so the presenter/grader can paste it into the Eval CSV prompt.
    """
    configured = os.environ.get("CYBERAWARE_EXPORT_KEY", "").strip()
    if configured:
        return configured
    generated = secrets.token_urlsafe(12)
    print(
        "\n[CyberAware] Evaluation CSV export key for this run: "
        f"{generated}\n"
        "             (set CYBERAWARE_EXPORT_KEY to use a fixed key)\n",
        flush=True,
    )
    return generated


EXPORT_KEY = _load_export_key()


class TestSubmissionRequest(BaseModel):
    levelId: int = Field(ge=1, le=4)
    phase: str = Field(pattern="^(pre|post)$")
    score: int = Field(ge=0)
    totalQuestions: int = Field(ge=1)
    answers: List[Any] = Field(default_factory=list)


class SurveyRequest(BaseModel):
    levelId: int = Field(ge=1, le=4)
    clarityRating: int = Field(ge=1, le=5)
    usefulnessRating: int = Field(ge=1, le=5)
    comment: str = Field(default="", max_length=1000)


@router.post("/tests")
def submit_test(
    body: TestSubmissionRequest,
    user: User = Depends(get_current_user),
    session: Session = Depends(get_session),
):
    sub = TestSubmission(
        user_id=user.id,
        level_id=body.levelId,
        phase=body.phase,
        score=body.score,
        total_questions=body.totalQuestions,
        answers_json=json.dumps(body.answers),
    )
    session.add(sub)
    session.commit()

    pre = session.exec(
        select(TestSubmission)
        .where(
            TestSubmission.user_id == user.id,
            TestSubmission.level_id == body.levelId,
            TestSubmission.phase == "pre",
        )
        .order_by(TestSubmission.submitted_at.desc())
    ).first()

    pre_score = pre.score if pre else None
    delta = (body.score - pre_score) if (body.phase == "post" and pre_score is not None) else None

    return {
        "ok": True,
        "phase": body.phase,
        "score": body.score,
        "totalQuestions": body.totalQuestions,
        "preScore": pre_score,
        "delta": delta,
    }


@router.post("/survey")
def submit_survey(
    body: SurveyRequest,
    user: User = Depends(get_current_user),
    session: Session = Depends(get_session),
):
    survey = SurveyResponse(
        user_id=user.id,
        level_id=body.levelId,
        clarity_rating=body.clarityRating,
        usefulness_rating=body.usefulnessRating,
        comment=body.comment.strip(),
    )
    session.add(survey)
    session.commit()
    return {"ok": True, "surveyId": survey.id}


@router.get("/export/evaluation.csv")
def export_evaluation_csv(
    x_export_key: Optional[str] = Header(default=None),
    key: Optional[str] = None,
    session: Session = Depends(get_session),
):
    provided = x_export_key or key or ""
    if not hmac.compare_digest(provided.encode("utf-8"), EXPORT_KEY.encode("utf-8")):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Missing or invalid evaluation export key",
        )

    users = session.exec(select(User)).all()
    attempts = session.exec(select(LessonAttempt)).all()
    tests = session.exec(select(TestSubmission)).all()
    surveys = session.exec(select(SurveyResponse)).all()
    drills = session.exec(select(RecoveryDrillLog)).all()

    buf = io.StringIO()
    writer = csv.writer(buf)
    writer.writerow(
        [
            "user_id",
            "nickname",
            "is_guest",
            "level_id",
            "pre_score",
            "post_score",
            "learning_delta",
            "lessons_passed",
            "total_stars",
            "total_hints_used",
            "total_wrong_attempts",
            "recovery_drills_passed",
            "clarity_rating",
            "usefulness_rating",
            "survey_comment",
        ]
    )

    for u in users:
        for lvl in (1, 2):
            u_attempts = [a for a in attempts if a.user_id == u.id and a.level_id == lvl]
            u_tests = [t for t in tests if t.user_id == u.id and t.level_id == lvl]
            u_surveys = [s for s in surveys if s.user_id == u.id and s.level_id == lvl]
            u_drills = [d for d in drills if d.user_id == u.id and d.level_id == lvl and d.passed]

            if not (u_attempts or u_tests or u_surveys):
                continue

            pre = next((t for t in reversed(u_tests) if t.phase == "pre"), None)
            post = next((t for t in reversed(u_tests) if t.phase == "post"), None)
            pre_score = pre.score if pre else ""
            post_score = post.score if post else ""
            delta = (post.score - pre.score) if (pre and post) else ""

            best_stars: dict[str, int] = {}
            passed_ids: set[str] = set()
            for a in u_attempts:
                if a.passed:
                    passed_ids.add(a.lesson_id)
                best_stars[a.lesson_id] = max(best_stars.get(a.lesson_id, 0), a.stars)

            latest_survey = u_surveys[-1] if u_surveys else None

            writer.writerow(
                [
                    u.id[:8],
                    u.nickname,
                    u.is_guest,
                    lvl,
                    pre_score,
                    post_score,
                    delta,
                    len(passed_ids),
                    sum(best_stars.values()),
                    sum(a.hints_used for a in u_attempts),
                    sum(a.wrong_attempts for a in u_attempts),
                    len(u_drills),
                    latest_survey.clarity_rating if latest_survey else "",
                    latest_survey.usefulness_rating if latest_survey else "",
                    latest_survey.comment if latest_survey else "",
                ]
            )

    return Response(
        content=buf.getvalue(),
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=cyberaware_evaluation.csv"},
    )
