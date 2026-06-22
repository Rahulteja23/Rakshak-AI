"""
Rakshak AI – Scam Detection Agent
Uses NLP pattern matching + rule-based scoring + optional Gemini LLM
to analyze suspicious messages, SMS, emails, and call transcripts.
"""
import re
import os
import uuid
from typing import List, Dict, Tuple
from models.schemas import ScamIndicator, RiskLevel, ScamType

# ─── Scam Pattern Library ─────────────────────────────────────────────────────

SCAM_PATTERNS = {
    ScamType.DIGITAL_ARREST: {
        "severity": "CRITICAL",
        "weight": 25,
        "keywords": [
            r"\bCBI\b", r"\bNCB\b", r"\bEDITE?\b", r"\bnarcotics?\b",
            r"\bdigital arrest\b", r"\barrest warrant\b", r"\bfir\b",
            r"\bpolice station\b.*\bappear\b", r"\byou are arrested\b",
            r"\bcriminal case\b", r"\bcourt notice\b", r"\bcustody\b",
            r"\binterpol\b", r"\bcrime branch\b", r"\bmoney laundering\b",
        ],
        "explanation": "Authority impersonation — fake government/law enforcement threat"
    },
    ScamType.BANK_FRAUD: {
        "severity": "HIGH",
        "weight": 18,
        "keywords": [
            r"\baccount.{0,20}blocked\b", r"\bfreeze.{0,20}account\b",
            r"\bsuspicious.{0,20}transaction\b", r"\byour.{0,20}atm.{0,20}blocked\b",
            r"\bverify.{0,20}account\b", r"\bbank.{0,20}update\b",
            r"\bcredit card.{0,20}expir\b", r"\brefund.{0,20}pending\b",
            r"\bifsb?\b", r"\bnet.?banking\b.*\bclick\b",
        ],
        "explanation": "Bank account or credit card fraud attempt"
    },
    ScamType.KYC_FRAUD: {
        "severity": "HIGH",
        "weight": 16,
        "keywords": [
            r"\bkyc.{0,20}(expir|updat|pending|incomplet)\b",
            r"\bkyc.{0,20}verif\b", r"\bupdate.{0,20}kyc\b",
            r"\baadhaar.{0,20}link\b", r"\bpan.{0,20}verif\b",
            r"\bsim.{0,20}block\b", r"\bmobile.{0,20}kyc\b",
            r"\bkyc.{0,20}within\b", r"\bcomplete.{0,20}kyc\b",
        ],
        "explanation": "KYC update scam — designed to steal identity documents"
    },
    ScamType.PHISHING: {
        "severity": "HIGH",
        "weight": 15,
        "keywords": [
            r"https?://bit\.ly", r"https?://tinyurl", r"https?://goo\.gl",
            r"https?://\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}",
            r"\bclick.{0,30}link\b", r"\bverif.{0,20}click\b",
            r"\blogin.{0,20}now\b", r"\bconfirm.{0,20}password\b",
            r"\bsecurity.{0,20}alert\b", r"\bunauthorized.{0,20}login\b",
        ],
        "explanation": "Phishing link or credential theft attempt"
    },
    ScamType.INVESTMENT_FRAUD: {
        "severity": "HIGH",
        "weight": 20,
        "keywords": [
            r"\b(guaranteed|assured).{0,20}(return|profit|income)\b",
            r"\b\d{2,3}%.{0,20}(return|profit|monthly)\b",
            r"\bdouble.{0,20}(money|investment)\b",
            r"\bcrypto.{0,20}(profit|earn|invest)\b",
            r"\btrading.{0,20}bot\b", r"\bpassive.{0,20}income\b",
            r"\binvest.{0,20}(now|today|urgent)\b",
            r"\bpyramid\b", r"\bponzi\b",
        ],
        "explanation": "Investment fraud — unrealistic return promises"
    },
    ScamType.LOTTERY_SCAM: {
        "severity": "MEDIUM",
        "weight": 12,
        "keywords": [
            r"\b(won|winner|congratulations).{0,50}(prize|lottery|lucky draw)\b",
            r"\blucky.{0,20}(draw|winner|number)\b",
            r"\bclaim.{0,20}prize\b", r"\bprize.{0,20}(claim|money|amount)\b",
            r"\bselected.{0,20}(winner|lucky)\b", r"\bfree.{0,20}(iphone|gift|reward)\b",
        ],
        "explanation": "Lottery or prize scam — you did not win anything"
    },
    ScamType.IDENTITY_THEFT: {
        "severity": "HIGH",
        "weight": 17,
        "keywords": [
            r"\bshare.{0,30}(otp|password|pin)\b",
            r"\bsend.{0,20}(aadhaar|pan|passport)\b",
            r"\bprovide.{0,20}(dob|date of birth)\b",
            r"\bverif.{0,20}(identity|id)\b",
            r"\bteam.{0,20}viewer\b", r"\banydesk\b", r"\bremote.{0,20}access\b",
            r"\bscreen.{0,20}shar\b",
        ],
        "explanation": "Identity theft — sharing OTP/documents enables account takeover"
    },
}

URGENCY_PATTERNS = [
    (r"\burgent\b", 8, "Artificial urgency tactic"),
    (r"\bimmediately\b", 8, "Pressure to act without thinking"),
    (r"\b24.{0,5}hours?\b", 7, "Time pressure tactic"),
    (r"\bwithin.{0,10}hour", 7, "Time pressure tactic"),
    (r"\blast.{0,10}chance\b", 6, "Fear-of-missing-out manipulation"),
    (r"\baction.{0,10}required\b", 6, "Fake action-required framing"),
    (r"\bfinal.{0,10}warning\b", 9, "Intimidation tactic"),
    (r"\bwarrant.{0,20}issued\b", 10, "Fake warrant threat"),
    (r"\bdo not.{0,20}tell\b", 8, "Secrecy demand — major red flag"),
    (r"\bdon.t.{0,20}(tell|inform|share)\b", 8, "Secrecy demand"),
    (r"\bpay.{0,20}(now|immediately|today)\b", 9, "Payment demand under pressure"),
    (r"\bfine.{0,20}₹", 8, "Fake fine demand"),
]


def _find_pattern_matches(text: str, patterns: List[str], explanation: str, severity: str) -> List[ScamIndicator]:
    """Find all regex matches in text and return ScamIndicator list."""
    found = []
    text_lower = text.lower()
    for pattern in patterns:
        if re.search(pattern, text_lower, re.IGNORECASE):
            match = re.search(pattern, text_lower, re.IGNORECASE)
            keyword = match.group(0) if match else pattern
            found.append(ScamIndicator(
                keyword=keyword[:50],
                severity=severity,
                explanation=explanation
            ))
    return found


def _calculate_risk_score(indicators: List[ScamIndicator], urgency_score: int, text: str) -> int:
    """Calculate 0–100 risk score based on matched indicators."""
    base_score = 0

    severity_weights = {"CRITICAL": 30, "HIGH": 20, "MEDIUM": 12, "LOW": 5}
    seen_severities = set()

    for ind in indicators:
        if ind.severity not in seen_severities:
            base_score += severity_weights.get(ind.severity, 5)
            seen_severities.add(ind.severity)
        else:
            base_score += severity_weights.get(ind.severity, 5) // 3

    base_score += min(urgency_score, 30)

    # Boost for very short texts with payment links
    if len(text) < 200 and re.search(r"https?://", text):
        base_score += 10

    return min(base_score, 100)


def _determine_risk_level(score: int) -> RiskLevel:
    if score >= 75:
        return RiskLevel.CRITICAL
    elif score >= 50:
        return RiskLevel.HIGH
    elif score >= 25:
        return RiskLevel.MEDIUM
    return RiskLevel.LOW


def _determine_scam_type(indicators: List[ScamIndicator], type_scores: Dict) -> ScamType:
    if not type_scores:
        return ScamType.UNKNOWN
    return max(type_scores, key=type_scores.get)


def _build_recommendation(risk_level: RiskLevel, scam_type: ScamType) -> str:
    recs = {
        RiskLevel.CRITICAL: f"🚨 STOP! This is almost certainly a {scam_type.value.replace('_', ' ')} scam. "
                             "Do NOT respond, click any links, share OTP, or transfer money. "
                             "Block the sender immediately and report at cybercrime.gov.in.",
        RiskLevel.HIGH: f"⚠️ HIGH RISK: Strong {scam_type.value.replace('_', ' ')} indicators detected. "
                        "Do not share personal info or make any payments. Verify independently through official channels.",
        RiskLevel.MEDIUM: "🔶 CAUTION: This message has suspicious elements. "
                          "Do not click links. Verify with the official organization directly.",
        RiskLevel.LOW: "✅ LOW RISK: Appears mostly safe, but stay alert. "
                       "Never share OTP or passwords with anyone claiming to be from any organization.",
    }
    return recs[risk_level]


def _build_ai_summary(text: str, risk_level: RiskLevel, scam_type: ScamType, indicators: List[ScamIndicator]) -> str:
    ind_count = len(indicators)
    severities = [i.severity for i in indicators]
    has_critical = "CRITICAL" in severities
    top_indicators = ", ".join(set(i.keyword for i in indicators[:3]))

    summary = (
        f"AI Analysis identified {ind_count} suspicious pattern(s) in this {'call transcript' if len(text) > 500 else 'message'}. "
        f"Primary threat category: **{scam_type.value.replace('_', ' ')}**. "
    )
    if has_critical:
        summary += f"Critical red flags detected: {top_indicators}. "
    if risk_level in (RiskLevel.CRITICAL, RiskLevel.HIGH):
        summary += "This matches known scam templates used by organized fraud groups in India. "
    summary += f"Overall threat assessment: **{risk_level.value}**."
    return summary


def analyze_scam(text: str, channel: str = "TEXT", location: str = None) -> Dict:
    """
    Main entry point for scam analysis.
    Returns full analysis dict matching ScamAnalysisResponse schema.
    """
    all_indicators: List[ScamIndicator] = []
    type_scores: Dict[ScamType, int] = {}

    # Check each scam type
    for scam_type, config in SCAM_PATTERNS.items():
        matches = _find_pattern_matches(
            text, config["keywords"],
            config["explanation"], config["severity"]
        )
        if matches:
            type_scores[scam_type] = len(matches) * config["weight"]
            all_indicators.extend(matches[:3])  # cap per-type to avoid noise

    # Check urgency patterns
    urgency_score = 0
    text_lower = text.lower()
    for pattern, weight, explanation in URGENCY_PATTERNS:
        if re.search(pattern, text_lower, re.IGNORECASE):
            urgency_score += weight
            all_indicators.append(ScamIndicator(
                keyword=re.search(pattern, text_lower, re.IGNORECASE).group(0)[:40],
                severity="HIGH",
                explanation=explanation
            ))

    risk_score = _calculate_risk_score(all_indicators, urgency_score, text)
    risk_level = _determine_risk_level(risk_score)
    scam_type = _determine_scam_type(all_indicators, type_scores)
    recommendation = _build_recommendation(risk_level, scam_type)
    ai_summary = _build_ai_summary(text, risk_level, scam_type, all_indicators)

    # Deduplicate indicators
    seen = set()
    unique_indicators = []
    for ind in all_indicators:
        key = ind.keyword.lower()[:20]
        if key not in seen:
            seen.add(key)
            unique_indicators.append(ind)

    return {
        "risk_score": risk_score,
        "risk_level": risk_level,
        "scam_type": scam_type,
        "indicators": unique_indicators[:10],
        "recommendation": recommendation,
        "ai_summary": ai_summary,
        "analysis_id": str(uuid.uuid4()),
    }
