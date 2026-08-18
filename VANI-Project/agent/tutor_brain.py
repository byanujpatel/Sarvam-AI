"""
VANI Tutor Brain — Session state management, language detection, and data channel publishing.
"""

import json
import logging
import re
from dataclasses import dataclass
from typing import Any

from livekit import rtc

logger = logging.getLogger("vani-brain")


# ── Language Detection ─────────────────────────────────────────────────────────

def detect_language(text: str) -> str:
    """
    Heuristic language detection.
    Returns "hi", "hinglish", or "en".
    """
    if not text or not text.strip():
        return "hinglish"

    has_devanagari = bool(re.search(r"[\u0900-\u097F]", text))
    has_latin = bool(re.search(r"[A-Za-z]", text))

    if has_devanagari and has_latin:
        return "hinglish"
    elif has_devanagari:
        return "hi"
    elif has_latin:
        return "en"
    return "hinglish"


# ── Data Channel Broadcaster ───────────────────────────────────────────────────

async def broadcast_data_message(room: rtc.Room, payload: dict[str, Any]) -> bool:
    """
    Publish JSON data packet over the LiveKit room data channel to all connected participants.
    """
    if not room or not room.local_participant:
        logger.warning("Room or local participant not available for broadcast")
        return False

    try:
        data_bytes = json.dumps(payload).encode("utf-8")
        await room.local_participant.publish_data(
            payload=data_bytes,
            reliable=True,
        )
        logger.info(f"Data channel published: {payload.get('type')}")
        return True
    except Exception as e:
        logger.error(f"Failed to publish to data channel: {e}")
        return False
