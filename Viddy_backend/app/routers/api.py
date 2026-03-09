"""
API routes compatible with designcombo.dev shape for frontend.
"""
import os
import threading
from fastapi import APIRouter, HTTPException

from app.models import (
    ProjectCreate,
    ProjectOut,
    ProjectResponse,
    ExportResponse,
    RenderResponse,
    RenderStatusOut,
    RenderStatusResponse,
    SpeechToTextRequest,
    TranscribeOut,
    VoiceOverRequest,
    VoiceOverOut,
    VoiceOverResponse,
    VoiceOverStatusOut,
    VoiceOverStatusResponse,
    VoicesSearchRequest,
    VoicesOut,
    VoiceItem,
    GenerateVoiceRequest,
    GenerateVoiceOut,
)
from app.store import (
    create_project,
    create_render_job,
    get_job,
    get_project,
    update_job,
    create_transcribe_job,
    get_transcribe_job,
    create_voice_over_job,
    get_voice_over_job,
)
from app.render import run_render
from app.transcribe import run_speech_to_text
from app.tts import run_tts_sync, get_voices_list

router = APIRouter()
BASE_URL = os.getenv("BASE_URL", "http://localhost:8000")


@router.post("/v1/projects", response_model=ProjectOut)
def post_projects(body: ProjectCreate):
    """Create project (store design + options)."""
    project_id = create_project(
        design=body.design,
        options=body.options or {},
    )
    return ProjectOut(project=ProjectResponse(id=project_id))


@router.post("/v1/projects/{project_id}/export", response_model=ExportResponse)
def post_export(project_id: str):
    """Start export: create render job and run render in background."""
    if not get_project(project_id):
        raise HTTPException(status_code=404, detail="Project not found")
    render_id = create_render_job(project_id)
    # Run render in background thread so we return immediately
    thread = threading.Thread(
        target=run_render,
        args=(render_id, project_id, BASE_URL, update_job),
        daemon=True,
    )
    thread.start()
    return ExportResponse(render=RenderResponse(id=render_id))


@router.get("/v1/projects/render/{render_id}/status", response_model=RenderStatusOut)
def get_render_status(render_id: str):
    """Get render job status (progress, presigned_url when completed)."""
    job = get_job(render_id)
    if not job:
        raise HTTPException(status_code=404, detail="Render job not found")
    return RenderStatusOut(
        render=RenderStatusResponse(
            status=job["status"],
            progress=job.get("progress", 0),
            presigned_url=job.get("presigned_url"),
            message=job.get("error"),
        )
    )


# --- Transcribe (speech-to-text) ---
@router.post("/v1/audios/speech-to-text")
def post_speech_to_text(body: SpeechToTextRequest):
    """Transcribe audio URL to text. Returns { transcribe: { url } } (sync)."""
    job_id = create_transcribe_job()
    run_speech_to_text(job_id, body.url, body.targetLanguage, BASE_URL)
    job = get_transcribe_job(job_id)
    if not job or job.get("status") != "COMPLETED":
        return {
            "transcribe": {
                "url": None,
                "message": job.get("error") if job else "Transcription failed",
            }
        }
    return {"transcribe": {"url": job["url"]}}


@router.get("/v1/transcribe/{transcribe_id}")
def get_transcribe_status(transcribe_id: str):
    """Get transcribe job status (for polling)."""
    job = get_transcribe_job(transcribe_id)
    if not job:
        raise HTTPException(status_code=404, detail="Transcribe job not found")
    return {"transcribe": {"status": job["status"], "url": job.get("url")}}


# --- Voice-over (TTS async job) ---
@router.post("/v1/voice-over", response_model=VoiceOverOut)
def post_voice_over(body: VoiceOverRequest):
    """Start TTS job. Returns { voiceOver: { id } }. Poll GET /v1/voice-over/{id} for url."""
    job_id = create_voice_over_job()
    thread = threading.Thread(
        target=run_tts_sync,
        args=(job_id, body.voiceId, body.text, BASE_URL),
        daemon=True,
    )
    thread.start()
    return VoiceOverOut(voiceOver=VoiceOverResponse(id=job_id))


@router.get("/v1/voice-over/{voice_over_id}", response_model=VoiceOverStatusOut)
def get_voice_over_status(voice_over_id: str):
    """Get voice-over job status and url when completed."""
    job = get_voice_over_job(voice_over_id)
    if not job:
        raise HTTPException(status_code=404, detail="Voice-over job not found")
    return VoiceOverStatusOut(
        voiceOver=VoiceOverStatusResponse(
            status=job["status"],
            url=job.get("url"),
        )
    )


# --- Voices list (for AI voice / TTS) ---
@router.post("/v1/voices/search", response_model=VoicesOut)
@router.post("/search-voices", response_model=VoicesOut)
def post_search_voices(body: VoicesSearchRequest):
    """List TTS voices. Frontend sends POST to /api/voices -> proxy to this."""
    all_voices = get_voices_list()
    limit = body.limit or 20
    page = (body.page or 1) - 1
    start = page * limit
    subset = all_voices[start : start + limit]
    return VoicesOut(voices=[VoiceItem(**v) for v in subset])


# --- Generate voice (TTS sync) ---
@router.post("/v1/generate-voice")
def post_generate_voice(body: GenerateVoiceRequest):
    """Generate speech from text and voiceId. Returns { url } and { agent: { url } } for FE."""
    job_id = create_voice_over_job()
    run_tts_sync(job_id, body.voiceId, body.text, BASE_URL)
    job = get_voice_over_job(job_id)
    if not job or job.get("status") != "COMPLETED":
        return {"url": None, "agent": None, "error": job.get("error") if job else "TTS failed"}
    url = job["url"]
    return {"url": url, "agent": {"url": url}}

