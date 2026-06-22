"""Rakshak AI – Scam Detection Routes"""
from fastapi import APIRouter, HTTPException
from models.schemas import ScamAnalysisRequest, ScamAnalysisResponse
from agents.scam_agent import analyze_scam

router = APIRouter(prefix="/api/scam", tags=["Scam Detection"])


@router.post("/analyze", response_model=ScamAnalysisResponse)
async def analyze_scam_message(request: ScamAnalysisRequest):
    try:
        result = analyze_scam(request.text, request.channel or "TEXT", request.location)
        return ScamAnalysisResponse(**result)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/sample-texts")
async def get_sample_texts():
    """Returns sample scam texts for UI demo purposes."""
    return [
        {
            "label": "Digital Arrest Scam",
            "text": (
                "URGENT: I am Inspector Sharma from CBI. Your Aadhaar card has been used in money laundering. "
                "A warrant has been issued against your name. You are under digital arrest. "
                "Do NOT tell your family. Pay ₹50,000 as bail amount within 24 hours to avoid arrest. "
                "Stay on the line and do not disconnect."
            ),
        },
        {
            "label": "KYC Expiry Scam",
            "text": (
                "Dear Customer, your KYC is incomplete and your bank account will be blocked within 24 hours. "
                "Click here to update KYC immediately: http://bit.ly/kyc-update-sbi. "
                "Action required to avoid account freeze."
            ),
        },
        {
            "label": "Investment Fraud",
            "text": (
                "Earn guaranteed 45% monthly returns through our AI trading bot! "
                "Double your investment in 30 days. Over 10,000 happy investors. "
                "Invest now — last chance for this exclusive offer. Crypto profits assured!"
            ),
        },
        {
            "label": "Lottery Scam",
            "text": (
                "Congratulations! You have been selected as the lucky winner of ₹25 Lakh in the "
                "National Digital Lottery 2024. Claim your prize within 48 hours. "
                "Send your Aadhaar copy and bank details to claim@national-prize.in"
            ),
        },
    ]
