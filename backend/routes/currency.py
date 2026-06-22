"""Rakshak AI – Currency Detection Routes"""
from fastapi import APIRouter, UploadFile, File, HTTPException
from models.schemas import CurrencyAnalysisResponse
from agents.currency_agent import analyze_currency

router = APIRouter(prefix="/api/currency", tags=["Currency Detection"])


@router.post("/scan", response_model=CurrencyAnalysisResponse)
async def scan_currency(file: UploadFile = File(...)):
    """Upload currency image for fake note detection."""
    if not file.filename:
        raise HTTPException(status_code=400, detail="No file uploaded")

    allowed = {".jpg", ".jpeg", ".png", ".bmp", ".tiff", ".webp"}
    import os
    ext = os.path.splitext(file.filename)[1].lower()
    if ext not in allowed:
        raise HTTPException(status_code=400, detail=f"Unsupported image type: {ext}")

    try:
        image_bytes = await file.read()
        if len(image_bytes) > 10 * 1024 * 1024:  # 10MB limit
            raise HTTPException(status_code=400, detail="Image too large (max 10MB)")

        result = analyze_currency(image_bytes, file.filename)
        return CurrencyAnalysisResponse(**result)
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
