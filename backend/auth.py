"""Auth: verify Supabase magic-link JWTs and a panic PIN for sensitive ops."""

from typing import Optional
from fastapi import Depends, HTTPException, Request, status
from jose import jwt, JWTError
from passlib.hash import bcrypt
from pydantic import BaseModel

from .config import get_settings


class CurrentUser(BaseModel):
    sub: str
    email: Optional[str] = None
    role: str = "authenticated"


def _decode(token: str) -> dict:
    s = get_settings()
    if not s.supabase_jwt_secret:
        raise HTTPException(500, "JWT secret not configured")
    try:
        return jwt.decode(
            token,
            s.supabase_jwt_secret,
            algorithms=["HS256"],
            audience="authenticated",
        )
    except JWTError as e:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, f"Invalid token: {e}")


def current_user(request: Request) -> CurrentUser:
    auth = request.headers.get("authorization", "")
    if not auth.lower().startswith("bearer "):
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Missing bearer token")
    payload = _decode(auth.split(" ", 1)[1])
    return CurrentUser(
        sub=payload["sub"],
        email=payload.get("email"),
        role=payload.get("role", "authenticated"),
    )


def require_panic_pin(pin: str) -> None:
    s = get_settings()
    if not s.panic_pin_hash:
        raise HTTPException(500, "Panic PIN not configured")
    if not bcrypt.verify(pin, s.panic_pin_hash):
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Wrong PIN")


def hash_pin(pin: str) -> str:
    return bcrypt.hash(pin)


CurrentUserDep = Depends(current_user)
