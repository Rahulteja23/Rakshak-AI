"""
Rakshak AI – In-Memory Data Store
Stores all reports, alerts, and fraud network data in memory.
Pre-seeded with realistic demo data for demonstration.
"""
import uuid
from datetime import datetime, timedelta
import random
from typing import Dict, List, Any

# ─── Store ───────────────────────────────────────────────────────────────────
reports: List[Dict] = []
alerts: List[Dict] = []
fraud_entities: Dict[str, Dict] = {}
fraud_connections: List[Dict] = []

# ─── Seed Data ───────────────────────────────────────────────────────────────

INDIA_STATES_SEED = [
    {"state": "Maharashtra", "state_code": "MH", "count": 312, "risk_level": "CRITICAL"},
    {"state": "Uttar Pradesh", "state_code": "UP", "count": 287, "risk_level": "CRITICAL"},
    {"state": "Delhi", "state_code": "DL", "count": 254, "risk_level": "CRITICAL"},
    {"state": "Gujarat", "state_code": "GJ", "count": 198, "risk_level": "HIGH"},
    {"state": "Rajasthan", "state_code": "RJ", "count": 176, "risk_level": "HIGH"},
    {"state": "Karnataka", "state_code": "KA", "count": 163, "risk_level": "HIGH"},
    {"state": "Tamil Nadu", "state_code": "TN", "count": 148, "risk_level": "HIGH"},
    {"state": "West Bengal", "state_code": "WB", "count": 142, "risk_level": "HIGH"},
    {"state": "Telangana", "state_code": "TS", "count": 131, "risk_level": "MEDIUM"},
    {"state": "Haryana", "state_code": "HR", "count": 118, "risk_level": "MEDIUM"},
    {"state": "Punjab", "state_code": "PB", "count": 97, "risk_level": "MEDIUM"},
    {"state": "Madhya Pradesh", "state_code": "MP", "count": 89, "risk_level": "MEDIUM"},
    {"state": "Bihar", "state_code": "BR", "count": 76, "risk_level": "MEDIUM"},
    {"state": "Andhra Pradesh", "state_code": "AP", "count": 68, "risk_level": "LOW"},
    {"state": "Kerala", "state_code": "KL", "count": 54, "risk_level": "LOW"},
    {"state": "Odisha", "state_code": "OD", "count": 43, "risk_level": "LOW"},
    {"state": "Jharkhand", "state_code": "JH", "count": 38, "risk_level": "LOW"},
    {"state": "Uttarakhand", "state_code": "UK", "count": 29, "risk_level": "LOW"},
    {"state": "Chhattisgarh", "state_code": "CG", "count": 27, "risk_level": "LOW"},
    {"state": "Assam", "state_code": "AS", "count": 23, "risk_level": "LOW"},
]

SCAM_ALERT_MESSAGES = [
    ("Digital Arrest scam detected from +91-9876543210", "DIGITAL_ARREST", "CRITICAL", "Delhi"),
    ("Phishing link targeting SBI customers circulating on WhatsApp", "PHISHING", "HIGH", "Mumbai"),
    ("Fake CBI officer scam reported in Noida", "DIGITAL_ARREST", "CRITICAL", "Noida"),
    ("Investment fraud network identified — ₹45L at risk", "INVESTMENT_FRAUD", "CRITICAL", "Hyderabad"),
    ("KYC expiry scam SMS wave detected", "KYC_FRAUD", "HIGH", "Bangalore"),
    ("Counterfeit ₹500 notes reported in market", "FAKE_CURRENCY", "HIGH", "Jaipur"),
    ("Lottery scam email campaign active — 1200 targets", "LOTTERY_SCAM", "MEDIUM", "Chennai"),
    ("OTP phishing bot cluster detected (32 numbers)", "PHISHING", "HIGH", "Pune"),
    ("Fake customer care number spreading via Facebook", "BANK_FRAUD", "MEDIUM", "Kolkata"),
    ("Digital arrest voice call pattern surge (+300% this week)", "DIGITAL_ARREST", "CRITICAL", "NCR"),
]

SCAM_TYPES_TREND = ["DIGITAL_ARREST", "BANK_FRAUD", "PHISHING", "KYC_FRAUD", "INVESTMENT_FRAUD"]

def _seed_fraud_network():
    """Pre-seed a realistic fraud network for demo."""
    global fraud_entities, fraud_connections

    # Fraud ring entities
    entities = [
        ("node_1", "PHONE", "+91-9876543210", 95, "Kingpin - Digital Arrest"),
        ("node_2", "PHONE", "+91-9123456789", 88, "Voice Scammer A"),
        ("node_3", "PHONE", "+91-9988776655", 82, "Voice Scammer B"),
        ("node_4", "BANK", "HDFC-4521-XXXX", 91, "Mule Account 1"),
        ("node_5", "BANK", "SBI-7892-XXXX", 87, "Mule Account 2"),
        ("node_6", "BANK", "ICICI-3341-XXXX", 79, "Mule Account 3"),
        ("node_7", "PHONE", "+91-8765432109", 70, "Recruiter"),
        ("node_8", "EMAIL", "cbi.officer2024@gmail.com", 93, "Phishing Email"),
        ("node_9", "PHONE", "+91-7654321098", 65, "Money Mule"),
        ("node_10", "BANK", "AXIS-9921-XXXX", 75, "Mule Account 4"),
        ("node_11", "PHONE", "+91-9012345678", 60, "Low-level Agent"),
        ("node_12", "EMAIL", "rbi.notice@yahoo.in", 88, "Phishing Email 2"),
    ]

    for eid, etype, identifier, risk, label in entities:
        fraud_entities[eid] = {
            "id": eid, "type": etype, "identifier": identifier,
            "risk_score": risk, "label": label
        }

    connections = [
        ("node_1", "node_2", "COORDINATES", 0.95),
        ("node_1", "node_3", "COORDINATES", 0.90),
        ("node_1", "node_4", "TRANSFERS_TO", 0.98),
        ("node_2", "node_4", "TRANSFERS_TO", 0.85),
        ("node_3", "node_5", "TRANSFERS_TO", 0.80),
        ("node_1", "node_8", "USES_EMAIL", 0.92),
        ("node_7", "node_2", "RECRUITS", 0.75),
        ("node_7", "node_3", "RECRUITS", 0.72),
        ("node_7", "node_9", "RECRUITS", 0.68),
        ("node_9", "node_10", "TRANSFERS_TO", 0.70),
        ("node_4", "node_6", "LINKED_ACCOUNT", 0.88),
        ("node_11", "node_5", "TRANSFERS_TO", 0.60),
        ("node_1", "node_12", "USES_EMAIL", 0.85),
        ("node_11", "node_9", "COORDINATES", 0.55),
    ]

    for src, tgt, ctype, weight in connections:
        fraud_connections.append({
            "source": src, "target": tgt,
            "connection_type": ctype, "weight": weight
        })


def _seed_reports():
    """Seed historical reports for charts."""
    global reports, alerts

    base_time = datetime.now() - timedelta(days=30)
    scam_types = ["DIGITAL_ARREST", "BANK_FRAUD", "PHISHING", "KYC_FRAUD",
                  "INVESTMENT_FRAUD", "LOTTERY_SCAM", "FAKE_CURRENCY"]
    locations = ["Delhi", "Mumbai", "Bangalore", "Hyderabad", "Noida", "Chennai", "Pune"]

    for i in range(120):
        t = base_time + timedelta(hours=random.randint(0, 720))
        reports.append({
            "report_id": str(uuid.uuid4()),
            "type": random.choice(scam_types),
            "location": random.choice(locations),
            "risk_level": random.choice(["HIGH", "CRITICAL", "MEDIUM"]),
            "timestamp": t,
            "amount_lost": random.choice([None, random.randint(1000, 500000)]),
            "status": random.choice(["PENDING", "VERIFIED", "RESOLVED"]),
        })

    # Seed alerts (most recent 15)
    now = datetime.now()
    for i, (msg, stype, risk, loc) in enumerate(SCAM_ALERT_MESSAGES):
        alerts.append({
            "id": str(uuid.uuid4()),
            "type": stype,
            "message": msg,
            "risk_level": risk,
            "timestamp": now - timedelta(minutes=i * 12),
            "location": loc,
        })


# Initialize on import
_seed_fraud_network()
_seed_reports()


# ─── Store Operations ─────────────────────────────────────────────────────────

def add_report(report: Dict) -> str:
    report_id = str(uuid.uuid4())
    report["report_id"] = report_id
    report["timestamp"] = datetime.now()
    report["status"] = "PENDING"
    reports.append(report)

    # Auto-add an alert
    alerts.insert(0, {
        "id": str(uuid.uuid4()),
        "type": report.get("incident_type", "UNKNOWN"),
        "message": f"New report: {report.get('incident_description', '')[:80]}...",
        "risk_level": "HIGH",
        "timestamp": datetime.now(),
        "location": report.get("location"),
    })

    return report_id


def get_reports() -> List[Dict]:
    return sorted(reports, key=lambda r: r["timestamp"], reverse=True)


def get_alerts(limit: int = 15) -> List[Dict]:
    return sorted(alerts, key=lambda a: a["timestamp"], reverse=True)[:limit]


def get_heatmap() -> List[Dict]:
    return INDIA_STATES_SEED


def get_dashboard_stats() -> Dict:
    total = len(reports)
    critical = sum(1 for r in reports if r.get("risk_level") == "CRITICAL")
    return {
        "total_reports": total,
        "active_alerts": critical,
        "scams_prevented": int(total * 0.68),
        "fraud_networks_detected": 7,
        "fake_currency_detected": 43,
        "digital_arrests_detected": 89,
        "avg_risk_score": 72.4,
        "top_scam_type": "DIGITAL_ARREST",
    }


def get_trend_data() -> List[Dict]:
    """30-day trend data for charts."""
    result = []
    base = datetime.now() - timedelta(days=29)
    for i in range(30):
        d = base + timedelta(days=i)
        result.append({
            "date": d.strftime("%b %d"),
            "scam_messages": random.randint(8, 45),
            "voice_scams": random.randint(3, 22),
            "fake_currency": random.randint(1, 10),
            "fraud_networks": random.randint(0, 5),
        })
    return result


def get_fraud_network_data(identifier: str) -> Dict:
    """Return the full fraud network for visualization."""
    return {
        "entities": list(fraud_entities.values()),
        "connections": fraud_connections,
    }
