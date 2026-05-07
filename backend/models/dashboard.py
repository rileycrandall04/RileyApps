from typing import Optional, Any
from uuid import UUID
from pydantic import BaseModel, Field


class TabIn(BaseModel):
    name: str
    icon: Optional[str] = None
    owner_id: Optional[str] = None
    layout_mode: str = "grid"


class TabPatch(BaseModel):
    name: Optional[str] = None
    icon: Optional[str] = None
    owner_id: Optional[str] = None
    layout_mode: Optional[str] = None
    position: Optional[int] = None


class Tab(BaseModel):
    id: UUID
    name: str
    icon: Optional[str] = None
    position: int
    owner_id: Optional[str] = None
    layout_mode: str
    is_pinned: bool


class CardIn(BaseModel):
    block_type: str
    size: str = "md"
    config: dict[str, Any] = Field(default_factory=dict)


class CardPatch(BaseModel):
    block_type: Optional[str] = None
    size: Optional[str] = None
    config: Optional[dict[str, Any]] = None
    position: Optional[int] = None


class Card(BaseModel):
    id: UUID
    tab_id: UUID
    block_type: str
    position: int
    size: str
    config: dict[str, Any]


class ReorderItem(BaseModel):
    id: UUID
    position: int


class ReorderRequest(BaseModel):
    items: list[ReorderItem]
