# Rakshak AI

A student prototype for exploring scam indicators in messages, call transcripts, images and example networks. The dashboard uses demo data. Outputs are experimental signals for manual review. They cannot establish fraud or authenticate currency.

## Local setup

Use two terminals in the repository root. For the pinned backend dependencies, start with Python 3.11. The frontend build was tested with Node.js 24. Dependency files and the npm lockfile are tracked. Local packages and bytecode are generated during installation.

### Backend

Use a fresh Python environment. No model key is needed to start with the local rules.

```bash
cd backend
python -m pip install -r requirements.txt
python -m uvicorn main:app --host 127.0.0.1 --port 8000
```

Check [service health](http://127.0.0.1:8000/health) and [API documentation](http://127.0.0.1:8000/docs). Use synthetic inputs with this demo.

### Frontend

```bash
cd rakshak-frontend
npm ci
npm run build
npm run dev
```

Open the local URL Vite prints, normally [localhost:5173](http://localhost:5173). The client targets port 8000. The production build goes into the ignored `dist/` directory.

---

## 🏗️ Architecture

```
┌──────────────────────────────────────────────────────────────┐
│              React Frontend (Vite + Recharts)                 │
│   Dashboard · Scam Detector · Voice · Currency · Network     │
└──────────────────────────┬───────────────────────────────────┘
                           │ REST API
┌──────────────────────────▼───────────────────────────────────┐
│              FastAPI Backend (Python)                         │
│   /api/scam · /api/voice · /api/currency · /api/network      │
└───────┬─────────────┬─────────────┬─────────────┬────────────┘
        │             │             │             │
   ScamAgent    VoiceAgent    CurrencyAgent  NetworkAgent
   (NLP+LLM)   (STT+Patterns) (OpenCV)      (NetworkX)
```

---

## 🤖 AI Agents

### 🔍 Scam Detection Agent
- **Technology**: Regex NLP + rule-based scoring
- **Detects**: Digital Arrest, Bank Fraud, KYC Scam, Phishing, Investment Fraud, Lottery Scam, Identity Theft
- **Output**: 0–100 risk score, risk level, scam type, matched indicators, recommendation
- **Upgrade**: Set `GEMINI_API_KEY` in `.env` for LLM-powered analysis

### 🎙️ Voice Scam Agent
- **Technology**: 20 arrest pattern regexes + mock STT (Whisper-compatible)
- **Detects**: "Digital Arrest" patterns, authority impersonation, confinement demands
- **Output**: Confidence score, red flags, arrest phrases, alert level
- **Upgrade**: Install `openai-whisper` for real audio transcription

### 💵 Currency Detection Agent
- **Technology**: OpenCV (6 computer vision checks)
- **Checks**: Edge clarity, color histogram, security thread, watermark, serial number, print sharpness
- **Output**: Genuine/Counterfeit verdict, per-feature Pass/Fail/Warn, confidence score

### 🕸️ Fraud Network Agent
- **Technology**: NetworkX graph traversal
- **Features**: Cluster detection, risk propagation, entity type classification
- **Output**: Network graph (nodes + edges), cluster ID, connected scam count, recommendations

---

## 📁 Project Structure

```
rakshak-ai/
├── backend/
│   ├── main.py                 # FastAPI app entry
│   ├── requirements.txt        # Python deps
│   ├── .env.example            # Copy to .env
│   ├── agents/
│   │   ├── scam_agent.py       # NLP scam detection
│   │   ├── voice_agent.py      # Voice/call analysis
│   │   ├── currency_agent.py   # OpenCV currency check
│   │   └── network_agent.py    # NetworkX graph analysis
│   ├── routes/
│   │   ├── scam.py             # POST /api/scam/analyze
│   │   ├── voice.py            # POST /api/voice/analyze-*
│   │   ├── currency.py         # POST /api/currency/scan
│   │   ├── network.py          # GET /api/network/analyze
│   │   ├── reports.py          # POST /api/reports/submit
│   │   └── dashboard.py        # GET /api/dashboard/*
│   ├── models/schemas.py       # Pydantic models
│   └── db/memory_store.py      # In-memory store + demo data

rakshak-frontend/
├── src/
│   ├── App.jsx                 # Router + layout
│   ├── index.css               # Full design system
│   ├── api/client.js           # All API calls
│   ├── components/Sidebar.jsx  # Navigation
│   └── pages/
│       ├── Dashboard.jsx       # Stats, heatmap, trends, alerts
│       ├── ScamDetector.jsx    # NLP scam analysis UI
│       ├── VoiceAnalyzer.jsx   # Voice/audio scam detection
│       ├── CurrencyScanner.jsx # Currency image scanning
│       ├── FraudNetwork.jsx    # Graph visualization
│       └── ReportCenter.jsx    # Report submission + PDF
```

---

## 🔑 Configuration

Copy `.env.example` to `.env`:
```env
# Optional: Enables LLM-powered scam analysis via Gemini
GEMINI_API_KEY=your_key_here

APP_PORT=8000
ALLOWED_ORIGINS=http://localhost:5173
```

Get a free Gemini API key at [aistudio.google.com](https://aistudio.google.com/)

---

## 🛡️ Safety Helplines

| Service | Contact |
|---------|---------|
| Cyber Crime Helpline | **1930** |
| National Cyber Crime Portal | [cybercrime.gov.in](https://cybercrime.gov.in) |
| Sanchar Saathi (Telecom Fraud) | [sancharsaathi.gov.in](https://sancharsaathi.gov.in) |
| I4C (Indian Cybercrime Coordination Centre) | [cybercrime.gov.in/i4c](https://cybercrime.gov.in) |

---

## 📡 API Reference

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/dashboard/stats` | GET | Dashboard statistics |
| `/api/dashboard/heatmap` | GET | India fraud heatmap data |
| `/api/dashboard/alerts` | GET | Live alert feed |
| `/api/dashboard/trends` | GET | 30-day fraud trend |
| `/api/scam/analyze` | POST | Analyze text for scam patterns |
| `/api/scam/sample-texts` | GET | Demo scam texts |
| `/api/voice/analyze-text` | POST | Analyze call transcript |
| `/api/voice/analyze-audio` | POST | Upload audio for STT + analysis |
| `/api/currency/scan` | POST | Upload currency image for CV check |
| `/api/network/analyze` | GET | Query fraud network graph |
| `/api/network/full-graph` | GET | Full fraud network data |
| `/api/reports/submit` | POST | Submit a fraud report |
| `/api/reports/complaint/{id}` | GET | Download PDF complaint |
| `/docs` | GET | Interactive Swagger API docs |
