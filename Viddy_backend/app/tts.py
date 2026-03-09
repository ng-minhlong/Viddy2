"""
Text-to-speech with edge-tts (Microsoft, free). Voice-over and generate-voice.
"""
import asyncio
import os
from pathlib import Path

from app.store import update_voice_over_job

OUTPUT_DIR = Path(__file__).resolve().parent.parent / "output" / "voice"
OUTPUT_DIR.mkdir(parents=True, exist_ok=True)


def _get_voice_id_to_edge(voice_id: str) -> str:
    """Map voiceId from frontend to edge-tts voice name. Edge uses names like 'en-US-JennyNeural'."""
    if not voice_id:
        return "en-US-JennyNeural"
    if "-" in voice_id and len(voice_id) > 10:
        return voice_id
    return "en-US-JennyNeural"


def run_tts_sync(job_id: str, voice_id: str, text: str, base_url: str) -> None:
    """Generate speech and save to file, update job with url."""
    try:
        import edge_tts
    except ImportError:
        update_voice_over_job(job_id, status="FAILED", error="edge-tts not installed")
        return
    update_voice_over_job(job_id, status="PROGRESS")
    try:
        voice = _get_voice_id_to_edge(voice_id)
        out_path = OUTPUT_DIR / f"{job_id}.mp3"
        async def _generate():
            communicate = edge_tts.Communicate(text, voice)
            await communicate.save(str(out_path))
        asyncio.run(_generate())
        url = f"{base_url.rstrip('/')}/output/voice/{job_id}.mp3"
        update_voice_over_job(job_id, status="COMPLETED", url=url)
    except Exception as e:
        update_voice_over_job(job_id, status="FAILED", error=str(e))


def get_voices_list() -> list[dict]:
    """Return list of edge-tts voices for /voices and /search-voices."""
    try:
        import edge_tts
    except ImportError:
        return []
    async def _list():
        return await edge_tts.list_voices()
    voices = asyncio.run(_list())
    return [
        {
            "id": v["ShortName"],
            "name": v.get("FriendlyName") or v["ShortName"],
            "gender": v.get("Gender", "").lower(),
            "language": v.get("Locale", "").split("-")[0] if v.get("Locale") else "",
            "locale": v.get("Locale"),
        }
        for v in voices
    ]
