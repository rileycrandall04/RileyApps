from fastapi import APIRouter
from pydantic import BaseModel

from ..auth import CurrentUserDep, require_panic_pin

router = APIRouter(prefix="/auth", tags=["auth"])


class PinBody(BaseModel):
    pin: str


@router.get("/me")
def me(user=CurrentUserDep):
    return user


@router.post("/panic-pin/verify")
def verify_pin(body: PinBody, _user=CurrentUserDep):
    require_panic_pin(body.pin)
    return {"ok": True}
