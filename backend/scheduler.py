"""APScheduler jobs. Real integrations land in later phases."""

import logging
from datetime import datetime, timedelta, timezone

from apscheduler.schedulers.asyncio import AsyncIOScheduler

from .db import supabase_admin

log = logging.getLogger(__name__)
scheduler = AsyncIOScheduler()


@scheduler.scheduled_job("cron", hour=3, minute=0, id="prune_locations")
async def prune_locations() -> None:
    cutoff = datetime.now(timezone.utc) - timedelta(days=7)
    try:
        supabase_admin().table("locations").delete().lt(
            "recorded_at", cutoff.isoformat()
        ).execute()
        log.info("Pruned locations older than %s", cutoff.isoformat())
    except Exception:
        log.exception("Failed to prune locations")


def start() -> None:
    if not scheduler.running:
        scheduler.start()
