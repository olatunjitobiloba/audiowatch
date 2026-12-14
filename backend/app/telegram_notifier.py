"""Telegram alert dispatcher with deduplication and cooldowns for AudioWatch."""

from __future__ import annotations

import logging
import os
import time
from threading import Lock

import httpx

from app.audio_analyzer import DetectedAnomaly, format_timestamp

logger = logging.getLogger("audiowatch.telegram")

_cooldown_lock = Lock()
_last_alert_sent: dict[str, float] = {}


def should_send_alert(stream_id: str, anomaly_type: str, cooldown_seconds: int = 120) -> bool:
    """Return True if this (stream_id, anomaly_type) is outside its cooldown window."""
    key = f"{stream_id}:{anomaly_type}"
    now = time.monotonic()
    with _cooldown_lock:
        last = _last_alert_sent.get(key)
        if last is not None and (now - last) < cooldown_seconds:
            return False
        _last_alert_sent[key] = now
        return True


def format_anomaly_message(
    *,
    stream_title: str,
    timestamp_seconds: int,
    anomaly: DetectedAnomaly,
) -> str:
    icon = "🔴" if anomaly.severity == "critical" else "🟠" if anomaly.severity == "high" else "🟡"
    ts = format_timestamp(timestamp_seconds)
    return (
        f"AudioWatch Monitor\n\n"
        f"{icon} {anomaly.severity.upper()} — {anomaly.anomaly_type.replace('_', ' ').title()} detected\n\n"
        f"Stream: {stream_title}\n"
        f"Video timestamp: {ts}\n"
        f"Duration: {anomaly.duration_seconds}s\n"
        f"Measured level: {anomaly.measured_value}\n"
        f"Possible causes: {anomaly.possible_causes}\n"
        f"Recommended action: {anomaly.recommended_action}"
    )


def format_resolved_message(
    *,
    stream_title: str,
    anomaly_type: str,
    total_downtime_seconds: int,
    current_dbfs: float,
) -> str:
    return (
        f"AudioWatch Monitor\n\n"
        f"🟢 RESOLVED — Audio restored\n\n"
        f"Stream: {stream_title}\n"
        f"Incident: {anomaly_type.replace('_', ' ').title()}\n"
        f"Total downtime: {total_downtime_seconds}s\n"
        f"Current audio level: {current_dbfs:.1f} dBFS\n"
        f"Status: Normal audio levels restored."
    )


async def send_telegram_message(chat_id: str | None, text: str) -> bool:
    """Send a Telegram message if TELEGRAM_BOT_TOKEN and chat_id are configured."""
    token = os.getenv("TELEGRAM_BOT_TOKEN", "").strip()
    target_chat = (chat_id or os.getenv("TELEGRAM_DEFAULT_CHAT_ID", "")).strip()
    if not token or not target_chat:
        logger.debug("Telegram not configured; skipping dispatch.")
        return False

    url = f"https://api.telegram.org/bot{token}/sendMessage"
    try:
        async with httpx.AsyncClient(timeout=5.0) as client:
            resp = await client.post(url, json={"chat_id": target_chat, "text": text})
            return resp.status_code == 200
    except Exception as exc:
        logger.warning("Telegram dispatch failed: %s", exc)
        return False
