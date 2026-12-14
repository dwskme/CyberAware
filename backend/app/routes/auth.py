from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field
from sqlmodel import Session, select

from ..auth_utils import create_token, get_current_user, get_optional_user, hash_password, verify_password
from ..database import get_session
from ..models import LevelProgress, User

router = APIRouter(prefix="/api/auth", tags=["auth"])


class GuestRequest(BaseModel):
    nickname: str = Field(min_length=1, max_length=40)


class RegisterRequest(BaseModel):
    nickname: str = Field(min_length=1, max_length=40)
    email: str = Field(min_length=3, max_length=120)
    password: str = Field(min_length=6, max_length=128)


class LoginRequest(BaseModel):
    email: str
    password: str


class AuthResponse(BaseModel):
    token: str
    user: dict


def ensure_default_levels(session: Session, user_id: str) -> None:
    existing = session.exec(select(LevelProgress).where(LevelProgress.user_id == user_id)).all()
    existing_ids = {lp.level_id for lp in existing}
    for lvl in (1, 2, 3, 4):
        if lvl not in existing_ids:
            session.add(
                LevelProgress(
                    user_id=user_id,
                    level_id=lvl,
                    lives_remaining=5,
                    unlocked=(lvl == 1),
                    checkpoint_passed=False,
                )
            )
    session.commit()


def serialize_user(user: User) -> dict:
    return {
        "id": user.id,
        "nickname": user.nickname,
        "email": user.email,
        "isGuest": user.is_guest,
    }


@router.post("/guest", response_model=AuthResponse)
def guest_session(body: GuestRequest, session: Session = Depends(get_session)):
    user = User(nickname=body.nickname.strip(), is_guest=True)
    session.add(user)
    session.commit()
    session.refresh(user)
    ensure_default_levels(session, user.id)
    return AuthResponse(token=create_token(user.id), user=serialize_user(user))


@router.post("/register", response_model=AuthResponse)
def register(
    body: RegisterRequest,
    current_user: Optional[User] = Depends(get_optional_user),
    session: Session = Depends(get_session),
):
    email = body.email.strip().lower()
    duplicate = session.exec(select(User).where(User.email == email)).first()
    if duplicate:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="An account with this email already exists")

    if current_user and current_user.is_guest:
        current_user.nickname = body.nickname.strip()
        current_user.email = email
        current_user.password_hash = hash_password(body.password)
        current_user.is_guest = False
        session.add(current_user)
        session.commit()
        session.refresh(current_user)
        user = current_user
    else:
        user = User(
            nickname=body.nickname.strip(),
            email=email,
            password_hash=hash_password(body.password),
            is_guest=False,
        )
        session.add(user)
        session.commit()
        session.refresh(user)
        ensure_default_levels(session, user.id)

    return AuthResponse(token=create_token(user.id), user=serialize_user(user))


@router.post("/login", response_model=AuthResponse)
def login(body: LoginRequest, session: Session = Depends(get_session)):
    email = body.email.strip().lower()
    user = session.exec(select(User).where(User.email == email)).first()
    if not user or not user.password_hash or not verify_password(body.password, user.password_hash):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid email or password")
    ensure_default_levels(session, user.id)
    return AuthResponse(token=create_token(user.id), user=serialize_user(user))


@router.get("/me")
def me(user: User = Depends(get_current_user)):
    return {"user": serialize_user(user)}
