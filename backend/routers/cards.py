from fastapi import APIRouter, HTTPException
from uuid import UUID

from ..auth import CurrentUserDep
from ..db import supabase_admin
from ..models.dashboard import Card, CardIn, CardPatch, ReorderRequest

router = APIRouter(tags=["cards"])


@router.get("/tabs/{tab_id}/cards", response_model=list[Card])
def list_cards(tab_id: UUID, _user=CurrentUserDep):
    res = (
        supabase_admin()
        .table("cards")
        .select("*")
        .eq("tab_id", str(tab_id))
        .order("position")
        .execute()
    )
    return res.data


@router.post("/tabs/{tab_id}/cards", response_model=Card, status_code=201)
def add_card(tab_id: UUID, body: CardIn, _user=CurrentUserDep):
    sb = supabase_admin()
    max_pos = (
        sb.table("cards")
        .select("position")
        .eq("tab_id", str(tab_id))
        .order("position", desc=True)
        .limit(1)
        .execute()
    )
    next_pos = (max_pos.data[0]["position"] + 1) if max_pos.data else 0
    res = (
        sb.table("cards")
        .insert({**body.model_dump(), "tab_id": str(tab_id), "position": next_pos})
        .execute()
    )
    return res.data[0]


@router.patch("/cards/{card_id}", response_model=Card)
def update_card(card_id: UUID, body: CardPatch, _user=CurrentUserDep):
    payload = {k: v for k, v in body.model_dump().items() if v is not None}
    if not payload:
        raise HTTPException(400, "No fields to update")
    res = supabase_admin().table("cards").update(payload).eq("id", str(card_id)).execute()
    if not res.data:
        raise HTTPException(404, "Card not found")
    return res.data[0]


@router.delete("/cards/{card_id}", status_code=204)
def delete_card(card_id: UUID, _user=CurrentUserDep):
    supabase_admin().table("cards").delete().eq("id", str(card_id)).execute()


@router.post("/tabs/{tab_id}/cards/reorder", status_code=204)
def reorder_cards(tab_id: UUID, body: ReorderRequest, _user=CurrentUserDep):
    sb = supabase_admin()
    for item in body.items:
        (
            sb.table("cards")
            .update({"position": item.position})
            .eq("id", str(item.id))
            .eq("tab_id", str(tab_id))
            .execute()
        )
