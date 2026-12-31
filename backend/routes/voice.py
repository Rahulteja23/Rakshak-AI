"""Rakshak AI – Voice Scam Detection Routes"""
from starlette.concurrency import run_in_threadpool
from fastapi import APIRouter, UploadFile, File, Form, HTTPException
from models.schemas import VoiceAnalysisResponse
from agents.voice_agent import analyze_voice, transcribe_audio

router = APIRouter(prefix="/api/voice", tags=["Voice Scam"])


@router.post("/analyze-text", response_model=VoiceAnalysisResponse)
async def analyze_voice_text(transcript: str = Form(...)):
    """Analyze a call transcript directly (text input)."""
    try:
        result = analyze_voice(transcript)
        return VoiceAnalysisResponse(**result)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/analyze-audio", response_model=VoiceAnalysisResponse)
async def analyze_voice_audio(file: UploadFile = File(...)):
    """Upload audio file → transcribe → analyze for scam patterns."""
    if not file.filename:
        raise HTTPException(status_code=400, detail="No file uploaded")

    allowed = {".wav", ".mp3", ".ogg", ".m4a", ".flac", ".webm"}
    import os
    ext = os.path.splitext(file.filename)[1].lower()
    if ext not in allowed:
        raise HTTPException(status_code=400, detail=f"Unsupported file type: {ext}")

    try:
        audio_bytes = await file.read()
        transcript = await run_in_threadpool(transcribe_audio, audio_bytes, file.filename)
    except ValueError as exc:
        raise HTTPException(422, "No usable transcript. Try another file or paste text.") from exc
    except RuntimeError as exc:
        raise HTTPException(503, "Transcription unavailable. Paste a transcript instead.") from exc
    return VoiceAnalysisResponse(**analyze_voice(transcript))


@router.get("/demo-transcript")
async def get_demo_transcript():
    """Returns a demo digital arrest scam transcript."""
    from agents.voice_agent import MOCK_DIGITAL_ARREST_TRANSCRIPT
    return {"transcript": MOCK_DIGITAL_ARREST_TRANSCRIPT}
