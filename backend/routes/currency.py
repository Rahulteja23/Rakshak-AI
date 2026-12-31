"""Rakshak AI – Currency Detection Routes"""
from starlette.concurrency import run_in_threadpool
from fastapi import APIRouter, UploadFile, File, HTTPException
from models.schemas import CurrencyAnalysisResponse
from agents.currency_agent import analyze_currency

router = APIRouter(prefix="/api/currency", tags=["Currency Detection"])


@router.post("/scan", response_model=CurrencyAnalysisResponse)
async def scan_currency(file: UploadFile = File(...)):
    """Run visual checks on an image. Authenticity remains unknown."""
    if not file.filename:
        raise HTTPException(status_code=400, detail="No file uploaded")

    allowed = {".jpg", ".jpeg", ".png", ".bmp", ".tiff", ".webp"}
    import os
    ext = os.path.splitext(file.filename)[1].lower()
    if ext not in allowed:
        raise HTTPException(status_code=400, detail=f"Unsupported image type: {ext}")

    try:
        image_bytes = await file.read(10 * 1024 * 1024 + 1)
        if len(image_bytes) > 10 * 1024 * 1024:  # 10MB limit
            raise HTTPException(status_code=400, detail="Image too large (max 10MB)")

        result = await run_in_threadpool(analyze_currency, image_bytes, file.filename)
    except ValueError as exc:
        raise HTTPException(422, "Upload a readable image at least 16 pixels on each side.") from exc
    except RuntimeError as exc:
        raise HTTPException(503, "Image analysis is unavailable. Check the OpenCV installation.") from exc
    return CurrencyAnalysisResponse(**result)
