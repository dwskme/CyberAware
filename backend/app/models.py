from datetime import datetime, timezone
from typing import Optional
from uuid import uuid4

from sqlmodel import Field, SQLModel


def utc_now() -> datetime:
    return datetime.now(timezone.utc)


def new_id() -> str:
    return uuid4().hex


class User(SQLModel, table=True):
    __tablename__ = "users"

    id: str = Field(default_factory=new_id, primary_key=True)
    nickname: str = Field(index=True)
    email: Optional[str] = Field(default=None, unique=True, index=True)
    password_hash: Optional[str] = Field(default=None)
    is_guest: bool = Field(default=True)
    created_at: datetime = Field(default_factory=utc_now)


class LevelProgress(SQLModel, table=True):
    __tablename__ = "level_progress"

    id: str = Field(default_factory=new_id, primary_key=True)
    user_id: str = Field(foreign_key="users.id", index=True)
    level_id: int = Field(index=True)
    lives_remaining: int = Field(default=5)
    unlocked: bool = Field(default=False)
    checkpoint_passed: bool = Field(default=False)


class LessonAttempt(SQLModel, table=True):
    __tablename__ = "lesson_attempts"

    id: str = Field(default_factory=new_id, primary_key=True)
    user_id: str = Field(foreign_key="users.id", index=True)
    lesson_id: str = Field(index=True)
    level_id: int = Field(index=True)
    score: int = Field(default=0)
    stars: int = Field(default=0)
    hints_used: int = Field(default=0)
    wrong_attempts: int = Field(default=0)
    passed: bool = Field(default=False)
    completed_at: datetime = Field(default_factory=utc_now)


class RecoveryDrillLog(SQLModel, table=True):
    __tablename__ = "recovery_drills"

    id: str = Field(default_factory=new_id, primary_key=True)
    user_id: str = Field(foreign_key="users.id", index=True)
    level_id: int = Field(index=True)
    concepts_json: str = Field(default="[]")
    passed: bool = Field(default=True)
    lives_restored: int = Field(default=3)
    completed_at: datetime = Field(default_factory=utc_now)


class TestSubmission(SQLModel, table=True):
    __tablename__ = "test_submissions"

    id: str = Field(default_factory=new_id, primary_key=True)
    user_id: str = Field(foreign_key="users.id", index=True)
    level_id: int = Field(index=True)
    phase: str = Field(index=True)  # "pre" or "post"
    score: int = Field(default=0)
    total_questions: int = Field(default=5)
    answers_json: str = Field(default="[]")
    submitted_at: datetime = Field(default_factory=utc_now)


class SurveyResponse(SQLModel, table=True):
    __tablename__ = "survey_responses"

    id: str = Field(default_factory=new_id, primary_key=True)
    user_id: str = Field(foreign_key="users.id", index=True)
    level_id: int = Field(index=True)
    clarity_rating: int = Field(default=5)
    usefulness_rating: int = Field(default=5)
    comment: str = Field(default="")
    submitted_at: datetime = Field(default_factory=utc_now)
