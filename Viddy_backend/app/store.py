"""
In-memory store for projects and render jobs.
In production you would use Redis or a database.
"""
import uuid
from typing import Any

# project_id -> { "design": ..., "options": ... }
projects: dict[str, dict[str, Any]] = {}

# render_id -> { "project_id", "status", "progress", "output_path", "presigned_url", "error" }
jobs: dict[str, dict[str, Any]] = {}


def create_project(design: dict, options: dict) -> str:
    project_id = str(uuid.uuid4())
    projects[project_id] = {"design": design, "options": options}
    return project_id


def create_render_job(project_id: str) -> str:
    render_id = str(uuid.uuid4())
    jobs[render_id] = {
        "project_id": project_id,
        "status": "PENDING",
        "progress": 0,
        "output_path": None,
        "presigned_url": None,
        "error": None,
    }
    return render_id


def get_job(render_id: str) -> dict | None:
    return jobs.get(render_id)


def get_project(project_id: str) -> dict | None:
    return projects.get(project_id)


def update_job(render_id: str, **kwargs: Any) -> None:
    if render_id in jobs:
        jobs[render_id].update(kwargs)


# --- Transcribe jobs (transcript_id -> status, url) ---
transcribe_jobs: dict[str, dict[str, Any]] = {}


def create_transcribe_job() -> str:
    job_id = str(uuid.uuid4())
    transcribe_jobs[job_id] = {"status": "PENDING", "url": None, "error": None}
    return job_id


def get_transcribe_job(job_id: str) -> dict | None:
    return transcribe_jobs.get(job_id)


def update_transcribe_job(job_id: str, **kwargs: Any) -> None:
    if job_id in transcribe_jobs:
        transcribe_jobs[job_id].update(kwargs)


# --- Voice-over jobs ---
voice_over_jobs: dict[str, dict[str, Any]] = {}


def create_voice_over_job() -> str:
    job_id = str(uuid.uuid4())
    voice_over_jobs[job_id] = {"status": "PENDING", "url": None, "error": None}
    return job_id


def get_voice_over_job(job_id: str) -> dict | None:
    return voice_over_jobs.get(job_id)


def update_voice_over_job(job_id: str, **kwargs: Any) -> None:
    if job_id in voice_over_jobs:
        voice_over_jobs[job_id].update(kwargs)
