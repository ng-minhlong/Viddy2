"""
Speech-to-text: download audio from URL, transcribe with faster-whisper (or placeholder).
Returns transcript JSON URL for frontend (captions).
"""
import json
import os
import tempfile
import urllib.request
from pathlib import Path

from app.store import (
    create_transcribe_job,
    get_transcribe_job,
    update_transcribe_job,
)

OUTPUT_DIR = Path(__file__).resolve().parent.parent / "output" / "transcripts"
OUTPUT_DIR.mkdir(parents=True, exist_ok=True)


def _download_audio(url: str) -> str:
    path = tempfile.mktemp(suffix=".mp3")
    urllib.request.urlretrieve(url, path)
    return path


def _transcribe_whisper(audio_path: str, language: str | None) -> list[dict]:
    try:
        from faster_whisper import WhisperModel
        model = WhisperModel("base", device="cpu", compute_type="int8")
        segments, _ = model.transcribe(audio_path, language=language or None)
        return [{"start": s.start, "end": s.end, "text": s.text} for s in segments]
    except ImportError:
        return []
    except Exception:
        return []


def _write_transcript_json(segments: list[dict], job_id: str) -> str:
    out_path = OUTPUT_DIR / f"{job_id}.json"
    data = {"segments": segments, "text": " ".join(s["text"] for s in segments)}
    with open(out_path, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=2)
    return str(out_path)


def run_speech_to_text(job_id: str, audio_url: str, target_language: str | None, base_url: str) -> None:
    update_transcribe_job(job_id, status="PROCESSING")
    try:
        audio_path = _download_audio(audio_url)
        try:
            lang = target_language.split("-")[0] if target_language else None
            segments = _transcribe_whisper(audio_path, lang)
        finally:
            try:
                os.unlink(audio_path)
            except Exception:
                pass
        if not segments:
            segments = [{"start": 0.0, "end": 0.0, "text": "(No speech detected or Whisper not available)"}]
        _write_transcript_json(segments, job_id)
        transcript_url = f"{base_url.rstrip('/')}/output/transcripts/{job_id}.json"
        update_transcribe_job(job_id, status="COMPLETED", url=transcript_url)
    except Exception as e:
        update_transcribe_job(job_id, status="FAILED", error=str(e))
