# Viddy Backend

Backend Python (FastAPI) cho chức năng export video, thay thế `api.designcombo.dev`.

## Yêu cầu

- Python 3.10+
- **FFmpeg** (bắt buộc để export): cài đặt và thêm vào PATH
  - Windows: https://ffmpeg.org/download.html hoặc `winget install ffmpeg`
  - macOS: `brew install ffmpeg`
- Tùy chọn: MoviePy để render từ clip trong design
- Tùy chọn: **faster-whisper** cho speech-to-text thật (`pip install faster-whisper`); nếu không cài, transcribe trả về placeholder
- **edge-tts** (trong requirements): TTS cho voice-over và generate-voice

## Cài đặt

```bash
cd Viddy_backend
python -m venv venv
# Windows:
venv\Scripts\activate
# macOS/Linux:
source venv/bin/activate
pip install -r requirements.txt
```

## Chạy

```bash
# Load biến môi trường từ .env
# Chạy server tại http://localhost:8000
uvicorn main:app --host 0.0.0.0 --port 8000
```

Hoặc dùng env:

```bash
set PORT=8000
uvicorn main:app --reload
```

## API (tương thích designcombo.dev + voices/TTS)

**Export video**
- `POST /v1/projects` — Tạo project (body: `{ design, options }`), trả về `{ project: { id } }`
- `POST /v1/projects/{project_id}/export` — Bắt đầu export, trả về `{ render: { id } }`
- `GET /v1/projects/render/{render_id}/status` — Trạng thái: `{ render: { status, progress, presigned_url } }`
- `GET /output/{render_id}.mp4` — Tải video đã render

**Transcribe (speech-to-text)**
- `POST /v1/audios/speech-to-text` — Body: `{ url, targetLanguage }` → `{ transcribe: { url } }` (URL file JSON transcript)
- `GET /v1/transcribe/{id}` — Trạng thái job transcribe

**Voice-over / TTS**
- `POST /v1/voice-over` — Body: `{ voiceId, text }` → `{ voiceOver: { id } }`
- `GET /v1/voice-over/{id}` — Trạng thái + `url` khi xong
- `POST /v1/voices/search` hoặc `POST /search-voices` — Body: `{ limit, page, query }` → `{ voices: [...] }` (danh sách giọng edge-tts)
- `POST /v1/generate-voice` — Body: `{ text, voiceId, folder? }` → `{ url, agent: { url } }`

**Static**
- `GET /output/transcripts/{id}.json` — File transcript
- `GET /output/voice/{id}.mp3` — File audio TTS
- `GET /health` — Health check

## Cấu hình (.env)

- `BASE_URL`: URL backend (vd: `http://localhost:8000`) để tạo link tải video.
- `PORT`, `HOST`: Chạy server.

Frontend (Viddy2_main) cần `VIDDY_BACKEND_URL=http://localhost:8000` để Next.js gọi đúng backend.
