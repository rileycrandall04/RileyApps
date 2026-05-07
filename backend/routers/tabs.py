from fastapi import APIRouter, HTTPException
from uuid import UUID

from ..auth import CurrentUserDep
from ..db import supabase_admin
from ..models.dashboard import Tab, TabIn, TabPatch

router = APIRouter(prefix="/tabs", tags=["tabs"])


@router.get("", response_model=list[Tab])
def list_tabs(_user=CurrentUserDep):
    res = supabase_admin().table("tabs").select("*").order("position").execute()
    return res.data


@router.post("", response_model=Tab, status_code=201)
def create_tab(body: TabIn, _user=CurrentUserDep):
    sb = supabase_admin()
    max_pos = sb.table("tabs").select("position").order("position", desc=True).limit(1).execute()
    next_pos = (max_pos.data[0]["position"] + 1) if max_pos.data else 0
    res = sb.table("tabs").insert({**body.model_dump(), "position": next_pos}).execute()
    return res.data[0]


@router.patch("/{tab_id}", response_model=Tab)
def update_tab(tab_id: UUID, body: TabPatch, _user=CurrentUserDep):
    payload = {k: v for k, v in body.model_dump().items() if v is not None}
    if not payload:
        raise HTTPException(400, "No fields to update")
    res = supabase_admin().table("tabs").update(payload).eq("id", str(tab_id)).execute()
    if not res.data:
        raise HTTPException(404, "Tab not found")
    return res.data[0]


@router.delete("/{tab_id}", status_code=204)
def delete_tab(tab_id: UUID, _user=CurrentUserDep):
    sb = supabase_admin()
    tab = sb.table("tabs").select("is_pinned").eq("id", str(tab_id)).single().execute()
    if not tab.data:
        raise HTTPException(404, "Tab not found")
    if tab.data["is_pinned"]:
        raise HTTPException(400, "Cannot delete pinned tab")
    sb.table("tabs").delete().eq("id", str(tab_id)).execute()


@router.post("/reorder", status_code=204)
def reorder_tabs(items: list[dict], _user=CurrentUserDep):
    sb = supabase_admin()
    for item in items:
        sb.table("tabs").update({"position": item["position"]}).eq("id", item["id"]).execute()
