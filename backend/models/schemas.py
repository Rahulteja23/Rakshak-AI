"""
Rakshak AI – Pydantic Schemas
All request/response models for the API
"""
from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any
from datetime import datetime
from enum import Enum


class RiskLevel(str, Enum):
    LOW = "LOW"
    MEDIUM = "MEDIUM"
    HIGH = "HIGH"
    CRITICAL = "CRITICAL"


class ScamType(str, Enum):
    DIGITAL_ARREST = "DIGITAL_ARREST"
    BANK_FRAUD = "BANK_FRAUD"
    PHISHING = "PHISHING"
    KYC_FRAUD = "KYC_FRAUD"
    INVESTMENT_FRAUD = "INVESTMENT_FRAUD"
    LOTTERY_SCAM = "LOTTERY_SCAM"
    IDENTITY_THEFT = "IDENTITY_THEFT"
    UNKNOWN = "UNKNOWN"


# ─── Scam Detection ──────────────────────────────────────────────────────────

class ScamAnalysisRequest(BaseModel):
    text: str = Field(..., min_length=5, description="Suspicious message or call transcript")
    channel: Optional[str] = Field("TEXT", description="SMS | WHATSAPP | EMAIL | CALL")
    location: Optional[str] = Field(None, description="City/State of the reporter")


class ScamIndicator(BaseModel):
    keyword: str
    severity: str
    explanation: str


class ScamAnalysisResponse(BaseModel):
    risk_score: int = Field(..., ge=0, le=100)
    risk_level: RiskLevel
    scam_type: ScamType
    indicators: List[ScamIndicator]
    recommendation: str
    ai_summary: str
    analysis_id: str


# ─── Voice Scam Detection ────────────────────────────────────────────────────

class VoiceAnalysisResponse(BaseModel):
    transcript: str
    arrest_patterns_found: List[str]
    confidence: float
    alert_level: RiskLevel
    scam_type: str
    red_flags: List[str]
    recommendation: str
    analysis_id: str


# ─── Currency Detection ──────────────────────────────────────────────────────

class CurrencyFeature(BaseModel):
    feature: str
    status: str  # PASS | FAIL | WARN
    description: str


class CurrencyAnalysisResponse(BaseModel):
    is_genuine: bool = Field(description="Legacy image rule flag. Authenticity is unknown.")
    confidence: float = Field(description="Uncalibrated score from fixed thresholds.")
    denomination: Optional[str] = Field(description="Experimental aspect ratio guess.")
    suspicious_features: List[CurrencyFeature]
    verdict: str
    analysis_id: str


# ─── Fraud Network ───────────────────────────────────────────────────────────

class FraudEntity(BaseModel):
    id: str
    type: str  # PHONE | BANK | EMAIL | PERSON
    identifier: str
    risk_score: int
    label: str


class FraudConnection(BaseModel):
    source: str
    target: str
    connection_type: str
    weight: float


class NetworkAnalysisResponse(BaseModel):
    query_entity: str
    entity_type: str
    risk_score: int
    cluster_id: Optional[str]
    total_connections: int
    network_nodes: List[FraudEntity]
    network_edges: List[FraudConnection]
    connected_scam_count: int
    recommendations: List[str]
    analysis_id: str


# ─── Reports ─────────────────────────────────────────────────────────────────

class ReportSubmitRequest(BaseModel):
    reporter_name: str = Field(..., min_length=2)
    reporter_phone: Optional[str] = None
    reporter_email: Optional[str] = None
    incident_type: str
    incident_description: str
    suspected_number: Optional[str] = None
    suspected_account: Optional[str] = None
    amount_lost: Optional[float] = None
    incident_date: Optional[str] = None
    location: Optional[str] = None
    evidence_text: Optional[str] = None


class ReportResponse(BaseModel):
    report_id: str
    status: str
    message: str
    complaint_number: str
    created_at: datetime


# ─── Dashboard ───────────────────────────────────────────────────────────────

class DashboardStats(BaseModel):
    total_reports: int
    active_alerts: int
    scams_prevented: int
    fraud_networks_detected: int
    fake_currency_detected: int
    digital_arrests_detected: int
    avg_risk_score: float
    top_scam_type: str


class HeatmapEntry(BaseModel):
    state: str
    state_code: str
    count: int
    risk_level: str


class AlertEntry(BaseModel):
    id: str
    type: str
    message: str
    risk_level: str
    timestamp: datetime
    location: Optional[str]


class TrendEntry(BaseModel):
    date: str
    scam_messages: int
    voice_scams: int
    fake_currency: int
    fraud_networks: int
