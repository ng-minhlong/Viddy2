"""
Pydantic models matching designcombo API shape for compatibility with frontend.
"""
from typing import Any, Optional
from pydantic import BaseModel, Field


class ProjectCreate(BaseModel):
    design: dict[str, Any]
    options: Optional[dict[str, Any]] = Field(default_factory=dict)


class ProjectResponse(BaseModel):
    id: str


class ProjectOut(BaseModel):
    project: ProjectResponse


class RenderResponse(BaseModel):
    id: str


class ExportResponse(BaseModel):
    render: RenderResponse


class RenderStatusResponse(BaseModel):
    status: str  # PENDING | PROCESSING | COMPLETED | FAILED
    progress: int = 0
    presigned_url: Optional[str] = None
    message: Optional[str] = None


class RenderStatusOut(BaseModel):
    render: RenderStatusResponse


# --- Transcribe (speech-to-text) ---
class SpeechToTextRequest(BaseModel):
    url: str
    targetLanguage: Optional[str] = "en"


class TranscribeItem(BaseModel):
    start: float
    end: float
    text: str


class TranscribeOut(BaseModel):
    transcribe: dict  # { "url": str } or { "id": str }


# --- Voice-over / TTS ---
class VoiceOverRequest(BaseModel):
    voiceId: str
    text: str


class VoiceOverResponse(BaseModel):
    id: str


class VoiceOverOut(BaseModel):
    voiceOver: VoiceOverResponse


class VoiceOverStatusResponse(BaseModel):
    status: str
    url: Optional[str] = None


class VoiceOverStatusOut(BaseModel):
    voiceOver: VoiceOverStatusResponse


# --- Voices list (TTS) ---
class VoicesSearchRequest(BaseModel):
    limit: int = 20
    page: int = 1
    query: Optional[dict[str, Any]] = None


class VoiceItem(BaseModel):
    id: str
    name: Optional[str] = None
    gender: Optional[str] = None
    language: Optional[str] = None
    locale: Optional[str] = None


class VoicesOut(BaseModel):
    voices: list[VoiceItem]


# --- Generate voice (TTS) ---
class GenerateVoiceRequest(BaseModel):
    text: str
    voiceId: str
    folder: Optional[str] = None


class GenerateVoiceOut(BaseModel):
    url: Optional[str] = None
    agent: Optional[dict] = None  # { url, duration? } for FE compatibility
    voiceOver: Optional[VoiceOverResponse] = None
