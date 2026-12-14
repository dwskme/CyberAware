import base64
import hashlib
import hmac
import json
import os
import secrets
from typing import Optional

from fastapi import Depends, Header, HTTPException, status
from sqlmodel import Session, select

from .database import get_session
from .models import User

SECRET_KEY = os.environ.get("CYBERAWARE_SECRET_KEY", "cyberaware-dev-secret-key-change-me")


def hash_password(password: str) -> str:
    salt = secrets.token_hex(16)
    derived = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt.encode("utf-8"), 100_000)
    return f"{salt}${derived.hex()}"


def verify_password(password: str, stored: str) -> bool:
    try:
        salt, expected_hex = stored.split("$", 1)
    except ValueError:
        return False
    derived = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt.encode("utf-8"), 100_000)
    return hmac.compare_digest(derived.hex(), expected_hex)


def create_token(user_id: str) -> str:
    payload = base64.urlsafe_b64encode(json.dumps({"uid": user_id}).encode("utf-8")).decode("utf-8")
    sig = hmac.new(SECRET_KEY.encode("utf-8"), payload.encode("utf-8"), hashlib.sha256).hexdigest()
    return f"{payload}.{sig}"


def decode_token(token: str) -> Optional[str]:
    try:
        payload, sig = token.split(".", 1)
    except ValueError:
        return None
    expected = hmac.new(SECRET_KEY.encode("utf-8"), payload.encode("utf-8"), hashlib.sha256).hexdigest()
    if not hmac.compare_digest(sig, expected):
        return None
    try:
        data = json.loads(base64.urlsafe_b64decode(payload.encode("utf-8")).decode("utf-8"))
        return data.get("uid")
    except Exception:
        return None


def get_optional_user(
    authorization: Optional[str] = Header(default=None),
    session: Session = Depends(get_session),
) -> Optional[User]:
    if not authorization or not authorization.startswith("Bearer "):
        return None
    uid = decode_token(authorization.removeprefix("Bearer ").strip())
    if not uid:
        return None
    return session.exec(select(User).where(User.id == uid)).first()


def get_current_user(user: Optional[User] = Depends(get_optional_user)) -> User:
    if not user:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid or missing session token")
    return user
