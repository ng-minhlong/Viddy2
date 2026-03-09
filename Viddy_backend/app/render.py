"""Render design JSON to MP4 using Python (moviepy/ffmpeg)."""
import os
import subprocess
import tempfile
from pathlib import Path
from typing import Any, Callable

# Output directory for rendered videos (served by FastAPI)
OUTPUT_DIR = Path(__file__).resolve().parent.parent / "output"
OUTPUT_DIR.mkdir(exist_ok=True)


def _get_video_tracks(design: dict) -> list[dict]:
    """Extract video track items from design JSON (designcombo shape)."""
    tracks = design.get("tracks", []) or []
    for track in tracks:
        if track.get("type") == "video" or (track.get("items") and any(
            i.get("type") == "video" for i in (track.get("items") or [])
        )):
            return track.get("items") or []
    # Fallback: any items with src (video URL)
    for track in tracks:
        items = track.get("items") or []
        for item in items:
            details = item.get("details") or item
            if details.get("src"):
                return items
    return []


def _get_duration_ms(design: dict) -> float:
    """Get timeline duration in ms from design."""
    return float(design.get("duration", 5000) or 5000)


def _get_size(design: dict) -> tuple[int, int]:
    """Get canvas size (width, height)."""
    size = design.get("size") or {}
    w = int(size.get("width", 1920) or 1920)
    h = int(size.get("height", 1080) or 1080)
    return w, h


def render_placeholder_ffmpeg(output_path: str, width: int = 1920, height: int = 1080, duration_sec: float = 5.0) -> bool:
    """Create a simple placeholder MP4 using ffmpeg (no moviepy)."""
    try:
        cmd = [
            "ffmpeg",
            "-f", "lavfi", "-i", f"color=c=black:s={width}x{height}:d={duration_sec}",
            "-f", "lavfi", "-i", "anullsrc=r=44100:cl=stereo",
            "-t", str(duration_sec),
            "-c:v", "libx264", "-pix_fmt", "yuv420p",
            "-c:a", "aac",
            "-y", output_path,
        ]
        subprocess.run(cmd, check=True, capture_output=True, timeout=120)
        return True
    except (subprocess.CalledProcessError, FileNotFoundError, subprocess.TimeoutExpired):
        return False


def render_with_moviepy(design: dict, output_path: str, on_progress: Callable[[int], None] | None = None) -> bool:
    """Render design to MP4 using MoviePy if available."""
    try:
        from moviepy.editor import ColorClip, concatenate_videoclips
    except ImportError:
        return False

    try:
        width, height = _get_size(design)
        duration_ms = _get_duration_ms(design)
        duration_sec = max(0.5, duration_ms / 1000.0)
        if on_progress:
            on_progress(10)

        # Try to use first video clip from design
        items = _get_video_tracks(design)
        clips = []
        if items:
            for i, item in enumerate(items):
                details = item.get("details") or item
                src = details.get("src")
                if not src or not src.startswith("http"):
                    continue
                try:
                    try:
                        from moviepy import VideoFileClip
                    except ImportError:
                        from moviepy.editor import VideoFileClip
                    with tempfile.NamedTemporaryFile(suffix=".mp4", delete=False) as tmp:
                        tmp_path = tmp.name
                    trim = item.get("trim") or {}
                    start = float(trim.get("start", 0) or 0) / 1000.0
                    end = start + (float(trim.get("duration", duration_ms) or duration_ms) / 1000.0)
                    import urllib.request
                    urllib.request.urlretrieve(src, tmp_path)
                    clip = VideoFileClip(tmp_path).subclip(start, min(end, duration_sec))
                    clips.append(clip)
                    os.unlink(tmp_path)
                except Exception:
                    pass
                if on_progress:
                    on_progress(20 + (i + 1) * 15)

        if clips:
            if on_progress:
                on_progress(70)
            final = concatenate_videoclips(clips) if len(clips) > 1 else clips[0]
            final = final.resize((width, height))
        else:
            if on_progress:
                on_progress(50)
            final = ColorClip(size=(width, height), color=(0, 0, 0), duration=duration_sec)

        if on_progress:
            on_progress(85)
        final.write_videofile(output_path, fps=30, codec="libx264", audio_codec="aac", logger=None)
        if on_progress:
            on_progress(100)
        final.close()
        return True
    except Exception:
        return False


def run_render(render_id: str, project_id: str, base_url: str, update_job_fn) -> None:
    """Background render: update job progress and set presigned_url when done."""
    from app.store import get_project

    update_job_fn(render_id, status="PROCESSING", progress=5)
    project = get_project(project_id)
    if not project:
        update_job_fn(render_id, status="FAILED", progress=0, error="Project not found")
        return

    design = project.get("design") or {}
    options = project.get("options") or {}
    width, height = _get_size(design)
    duration_sec = max(0.5, _get_duration_ms(design) / 1000.0)
    fps = int(options.get("fps", 30) or 30)

    out_name = f"{render_id}.mp4"
    output_path = str(OUTPUT_DIR / out_name)

    def on_progress(p: int):
        update_job_fn(render_id, progress=p)

    # Try moviepy first, then ffmpeg placeholder
    ok = render_with_moviepy(design, output_path, on_progress)
    if not ok:
        ok = render_placeholder_ffmpeg(output_path, width, height, duration_sec)

    if ok and os.path.isfile(output_path):
        # Serve file via same backend: GET /output/{id}.mp4
        presigned_url = f"{base_url.rstrip('/')}/output/{out_name}"
        update_job_fn(render_id, status="COMPLETED", progress=100, output_path=output_path, presigned_url=presigned_url)
    else:
        update_job_fn(render_id, status="FAILED", progress=0, error="Render failed (install ffmpeg for placeholder export)")
