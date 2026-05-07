from functools import lru_cache
from supabase import create_client, Client
from .config import get_settings


@lru_cache
def supabase_admin() -> Client:
    s = get_settings()
    if not s.supabase_url or not s.supabase_service_key:
        raise RuntimeError("Supabase URL/service key not configured")
    return create_client(s.supabase_url, s.supabase_service_key)
