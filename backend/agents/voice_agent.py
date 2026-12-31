"""
Rakshak AI – Voice Scam Detection Agent
Analyzes audio transcripts (or raw text from STT) to detect
"digital arrest" scam patterns and voice fraud indicators.
"""
import re
import uuid
from typing import List, Dict
from models.schemas import RiskLevel

# ─── Digital Arrest Phrase Patterns ──────────────────────────────────────────

ARREST_PATTERNS = [
    (r"\byou are under.{0,20}(arrest|custody)\b", "CRITICAL", "Direct arrest threat"),
    (r"\bdigital arrest\b", "CRITICAL", "Explicit 'digital arrest' scam phrase"),
    (r"\bcbi.{0,30}officer\b", "CRITICAL", "Fake CBI officer impersonation"),
    (r"\bncb.{0,30}(officer|agent|team)\b", "CRITICAL", "Fake NCB officer impersonation"),
    (r"\bnarcotics.{0,30}(bureau|division|officer)\b", "CRITICAL", "Narcotics impersonation"),
    (r"\byour.{0,20}(package|parcel).{0,30}(drugs?|contraband|illegal)\b", "CRITICAL", "Fake parcel-drug scam"),
    (r"\bwarrant.{0,20}(issued|against|your name)\b", "CRITICAL", "Fake warrant claim"),
    (r"\bsupreme court.{0,20}(notice|order|case)\b", "HIGH", "Fake Supreme Court notice"),
    (r"\bhigh court.{0,20}(summons?|notice)\b", "HIGH", "Fake High Court summons"),
    (r"\byou.{0,30}(money laundering|financial crime)\b", "HIGH", "Money laundering accusation"),
    (r"\bstay.{0,20}(on the line|connected|online)\b", "HIGH", "Confinement tactic"),
    (r"\bdo not.{0,30}(disconnect|hang up|call)\b", "HIGH", "Isolation tactic"),
    (r"\bdon.t.{0,20}(tell|inform|contact).{0,20}(family|anyone|lawyer)\b", "CRITICAL", "Secrecy demand"),
    (r"\bpay.{0,20}(bail|fine|penalty).{0,30}(avoid|prevent).{0,20}arrest\b", "CRITICAL", "Bail payment extortion"),
    (r"\btransfer.{0,20}(money|amount|funds).{0,30}(safe|secure|escrow)\b", "CRITICAL", "Money transfer demand"),
    (r"\byour.{0,20}(aadhaar|pan|bank).{0,20}(fraud|misuse|stolen)\b", "HIGH", "Identity fraud claim"),
    (r"\brbi.{0,30}(notice|alert|case)\b", "HIGH", "Fake RBI notice"),
    (r"\byou.{0,30}(terrorist|terrorism|terror)\b", "CRITICAL", "Terrorism accusation"),
    (r"\bsit still\b", "HIGH", "Physical confinement demand"),
    (r"\bvideo.{0,10}(call|conference).{0,20}(court|hearing|judge)\b", "HIGH", "Fake video court hearing"),
]

IDENTITY_CLAIM_PATTERNS = [
    r"\bI am.{0,20}(inspector|officer|constable|commissioner|dsp|sp)\b",
    r"\bI.m.{0,20}calling from.{0,30}(cbi|ncb|rbi|police|ministry)\b",
    r"\bthis is.{0,20}(cbi|ncb|ed|enforcement directorate)\b",
    r"\bofficial.{0,20}(government|ministry|department)\b",
    r"\bpolice.{0,20}headquarters\b",
]

def _find_arrest_patterns(text: str) -> List[Dict]:
    """Return list of matched arrest patterns with severity and explanation."""
    found = []
    text_lower = text.lower()
    for pattern, severity, explanation in ARREST_PATTERNS:
        match = re.search(pattern, text_lower, re.IGNORECASE)
        if match:
            found.append({
                "phrase": match.group(0)[:80],
                "severity": severity,
                "explanation": explanation,
            })
    return found


def _find_identity_claims(text: str) -> List[str]:
    """Detect fake identity claims (impersonation of officials)."""
    found = []
    text_lower = text.lower()
    for pattern in IDENTITY_CLAIM_PATTERNS:
        match = re.search(pattern, text_lower, re.IGNORECASE)
        if match:
            found.append(match.group(0)[:60])
    return found


def _calculate_voice_confidence(matched_patterns: List[Dict], text: str) -> float:
    """Calculate 0-1 confidence that this is a digital arrest scam call."""
    if not matched_patterns:
        return 0.0

    critical_count = sum(1 for p in matched_patterns if p["severity"] == "CRITICAL")
    high_count = sum(1 for p in matched_patterns if p["severity"] == "HIGH")

    score = (critical_count * 0.25) + (high_count * 0.12)

    # Boost for length (longer calls = more elaborate scam)
    if len(text) > 300:
        score += 0.1

    return min(round(score, 2), 0.99)


def _determine_alert_level(confidence: float) -> RiskLevel:
    if confidence >= 0.70:
        return RiskLevel.CRITICAL
    elif confidence >= 0.45:
        return RiskLevel.HIGH
    elif confidence >= 0.20:
        return RiskLevel.MEDIUM
    return RiskLevel.LOW


def _build_red_flags(matched_patterns: List[Dict], identity_claims: List[str]) -> List[str]:
    flags = []
    if identity_claims:
        flags.append(f"🎭 Caller impersonates government official: '{identity_claims[0]}'")
    for p in matched_patterns[:5]:
        flags.append(f"🚩 {p['explanation']}: \"{p['phrase']}\"")
    return flags


def _build_voice_recommendation(alert_level: RiskLevel, confidence: float) -> str:
    if alert_level == RiskLevel.CRITICAL:
        return (
            "🚨 HANG UP IMMEDIATELY. This is a Digital Arrest Scam. "
            "No government agency (CBI, NCB, RBI, Police) conducts arrests over phone/video calls. "
            "Do NOT pay any money. Report this call at cybercrime.gov.in or call 1930."
        )
    elif alert_level == RiskLevel.HIGH:
        return (
            "⚠️ DISCONNECT this call. High probability of Digital Arrest Scam. "
            "Call the official helpline of the alleged agency to verify. Do not share personal details."
        )
    elif alert_level == RiskLevel.MEDIUM:
        return (
            "🔶 Be cautious. Some suspicious patterns detected in this call. "
            "Do not make any payments or share personal information. Verify independently."
        )
    return "✅ No major threat patterns detected. Remain cautious with unsolicited calls."


# ─── Explicit demo transcript ───────────────────────────────────────

MOCK_DIGITAL_ARREST_TRANSCRIPT = (
    "Hello, I am Inspector Rajesh Kumar calling from CBI headquarters. "
    "Your Aadhaar card has been used in a money laundering case. "
    "We have a warrant issued against your name. "
    "You are under digital arrest. Stay on the line and do not disconnect. "
    "Do not tell your family about this call. "
    "To avoid arrest, you must transfer 50,000 rupees to our secure escrow account immediately."
)


def transcribe_audio(audio_bytes: bytes, filename: str) -> str:
    """Transcribe the uploaded recording. Examples belong to the demo route."""
    from pathlib import Path
    from tempfile import TemporaryDirectory

    if not audio_bytes:
        raise ValueError("Empty audio")
    try:
        import whisper
        model = whisper.load_model("tiny")
    except Exception as exc:
        raise RuntimeError("Transcription unavailable") from exc

    with TemporaryDirectory() as folder:
        path = Path(folder) / ("recording" + Path(filename).suffix)
        path.write_bytes(audio_bytes)
        try:
            result = model.transcribe(str(path))
        except Exception as exc:
            raise ValueError("Could not transcribe recording") from exc
    text = result.get("text") if isinstance(result, dict) else None
    if not isinstance(text, str) or not text.strip():
        raise ValueError("Empty transcript")
    return text.strip()


def analyze_voice(text: str) -> Dict:
    """
    Main entry point for voice/call transcript analysis.
    `text` can be a direct transcript or comes from STT transcription.
    """
    matched_patterns = _find_arrest_patterns(text)
    identity_claims = _find_identity_claims(text)
    confidence = _calculate_voice_confidence(matched_patterns, text)
    alert_level = _determine_alert_level(confidence)
    red_flags = _build_red_flags(matched_patterns, identity_claims)
    recommendation = _build_voice_recommendation(alert_level, confidence)

    # Determine scam type
    if any("narcotics" in p["explanation"].lower() or "parcel" in p["explanation"].lower()
           for p in matched_patterns):
        scam_type = "PARCEL/DRUG SCAM"
    elif any("cbi" in p["explanation"].lower() or "warrant" in p["explanation"].lower()
             for p in matched_patterns):
        scam_type = "DIGITAL ARREST SCAM"
    elif matched_patterns:
        scam_type = "AUTHORITY IMPERSONATION SCAM"
    else:
        scam_type = "UNKNOWN / BENIGN"

    arrest_phrases = [p["phrase"] for p in matched_patterns]

    return {
        "transcript": text[:2000],
        "arrest_patterns_found": arrest_phrases[:8],
        "confidence": confidence,
        "alert_level": alert_level,
        "scam_type": scam_type,
        "red_flags": red_flags,
        "recommendation": recommendation,
        "analysis_id": str(uuid.uuid4()),
    }
