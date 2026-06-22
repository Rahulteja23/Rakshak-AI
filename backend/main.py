"""
Rakshak AI – FastAPI Main Application
AI Digital Safety Intelligence System
"""
import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv

load_dotenv()

# ─── App ──────────────────────────────────────────────────────────────────────
app = FastAPI(
    title="Rakshak AI – Digital Safety Intelligence",
    description=(
        "AI-powered platform to detect, prevent and report scams, "
        "digital arrest fraud, fake currency, and fraud networks."
    ),
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
)

# ─── CORS ─────────────────────────────────────────────────────────────────────
origins = os.getenv("ALLOWED_ORIGINS", "http://localhost:5173,http://localhost:3000").split(",")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, use `origins` list
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ─── Routes ───────────────────────────────────────────────────────────────────
from routes.dashboard import router as dashboard_router
from routes.scam import router as scam_router
from routes.voice import router as voice_router
from routes.currency import router as currency_router
from routes.network import router as network_router
from routes.reports import router as reports_router

app.include_router(dashboard_router)
app.include_router(scam_router)
app.include_router(voice_router)
app.include_router(currency_router)
app.include_router(network_router)
app.include_router(reports_router)


# ─── Root ─────────────────────────────────────────────────────────────────────
@app.get("/")
async def root():
    return {
        "name": "Rakshak AI",
        "tagline": "AI Digital Safety Intelligence System",
        "version": "1.0.0",
        "status": "🛡️ Active — Protecting Citizens",
        "endpoints": {
            "docs": "/docs",
            "dashboard": "/api/dashboard/stats",
            "scam_analysis": "/api/scam/analyze",
            "voice_analysis": "/api/voice/analyze-text",
            "currency_scan": "/api/currency/scan",
            "network_analysis": "/api/network/analyze",
        },
    }


@app.get("/health")
async def health():
    return {"status": "ok", "service": "Rakshak AI Backend"}


if __name__ == "__main__":
    import uvicorn
    port = int(os.getenv("APP_PORT", 8000))
    uvicorn.run("main:app", host="0.0.0.0", port=port, reload=True)
