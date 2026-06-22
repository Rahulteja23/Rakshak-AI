"""Rakshak AI – Fraud Network Routes"""
from fastapi import APIRouter, HTTPException, Query
from models.schemas import NetworkAnalysisResponse
from agents.network_agent import analyze_network

router = APIRouter(prefix="/api/network", tags=["Fraud Network"])


@router.get("/analyze")
async def analyze_fraud_network(identifier: str = Query(..., description="Phone number, bank account, or email")):
    """Analyze an identifier against the fraud network graph."""
    if not identifier or len(identifier.strip()) < 5:
        raise HTTPException(status_code=400, detail="Identifier too short")
    try:
        result = analyze_network(identifier.strip())
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/full-graph")
async def get_full_graph():
    """Return the complete fraud network graph for visualization."""
    from db import memory_store
    return memory_store.get_fraud_network_data("")


@router.get("/known-numbers")
async def get_known_fraud_numbers():
    """Returns known fraud identifiers for demo lookups."""
    return [
        {"identifier": "+91-9876543210", "type": "PHONE", "label": "Kingpin"},
        {"identifier": "+91-9123456789", "type": "PHONE", "label": "Voice Scammer A"},
        {"identifier": "HDFC-4521-XXXX", "type": "BANK", "label": "Mule Account 1"},
        {"identifier": "cbi.officer2024@gmail.com", "type": "EMAIL", "label": "Phishing Email"},
        {"identifier": "+91-8765432109", "type": "PHONE", "label": "Recruiter"},
    ]
