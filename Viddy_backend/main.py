"""
Viddy Backend - FastAPI server for video export (replaces api.designcombo.dev).
"""
from pathlib import Path

from dotenv import load_dotenv
load_dotenv()

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse

from app.routers import api

app = FastAPI(
    title="Viddy Backend",
    description="Export video API - compatible with designcombo.dev shape",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(api.router, tags=["api"])

# Serve rendered output files (presigned_url points here)
OUTPUT_DIR = Path(__file__).resolve().parent / "output"


@app.get("/output/{filename:path}")
def get_output_file(filename: str):
    """Serve output files: MP4, transcripts JSON, voice MP3."""
    path = OUTPUT_DIR / filename
    if not path.is_file() or OUTPUT_DIR not in path.resolve().parents:
        from fastapi import HTTPException
        raise HTTPException(status_code=404, detail="File not found")
    suffix = path.suffix.lower()
    media = "video/mp4"
    if suffix == ".json":
        media = "application/json"
    elif suffix == ".mp3":
        media = "audio/mpeg"
    return FileResponse(path, media_type=media, filename=path.name)


@app.get("/health")
def health():
    return {"status": "ok"}
