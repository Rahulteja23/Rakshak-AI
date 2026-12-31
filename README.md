# Rakshak AI

A local student prototype for exploring patterns in messages, transcripts, images and example networks. The FastAPI backend runs rules and image processing. The React dashboard uses simulated incidents. Use synthetic examples and keep personal information out of this demo.

[Backend routes](backend/routes) · [Analysis code](backend/agents) · [Frontend](rakshak-frontend/src) · [API tests](backend/tests/test_local_demo.py) · [Build checks](.github/workflows/local-demo.yml)

## Try it locally

Use two terminals, both starting at the repository root. The tested setup uses Python 3.12 and Node.js 24. The repository tracks dependency files and the npm lockfile. A clean checkout installs its own packages. There is no API key requirement.

### 1. Start the backend

In a fresh Python environment, run

```bash
cd backend
python -m pip install -r requirements.txt
python -m pip check
python -m unittest discover -s tests -v
python -m uvicorn main:app --host 127.0.0.1 --port 8000
```

Open the [health check](http://127.0.0.1:8000/health) or [interactive API docs](http://127.0.0.1:8000/docs).

### 2. Build and start the dashboard

```bash
cd rakshak-frontend
npm ci --ignore-scripts
npm run build
npm run dev
```

Open the address printed by Vite, normally [localhost:5173](http://localhost:5173). The client expects the backend on port 8000. Each page loads its JavaScript when opened.

### 3. Check what happens when an input fails

| Try this | Expected behavior |
|---|---|
| Open Voice Analyzer and select Load Demo | An explicitly requested sample transcript appears. |
| Paste a short synthetic transcript | The rules score the supplied text. |
| Upload empty audio or a corrupt PNG | HTTP 422 and a message in the UI. No sample score replaces the input. |
| Upload nonempty audio without Whisper installed | HTTP 503 with the option to paste text. |
| Scan an image with the OpenCV backend unavailable | HTTP 503. No image verdict is generated. |

The [automated tests](backend/tests/test_local_demo.py) cover application startup, dashboard routes, manual text entry, empty files, decoding errors, unavailable dependencies, temporary file cleanup and a synthetic image. They simulate Whisper responses and exercise the real OpenCV pipeline. They measure software behavior only.

## What each module can show

| Module | Implementation and limits |
|---|---|
| [Messages](backend/agents/scam_agent.py) | Local regular expressions and weighted rules. The summary comes from a template. The current path runs without an LLM. |
| [Voice](backend/agents/voice_agent.py) | Pasted transcripts use pattern matching. Audio uploads require a working Whisper installation, its tiny model and audio decoding tools. These optional components are outside the default setup. |
| [Images](backend/agents/currency_agent.py) | Six OpenCV checks measure visual properties. Lighting and image quality affect them. The legacy API fields `is_genuine` and `confidence` encode a rule threshold and a heuristic score. They cannot establish authenticity. |
| [Network](backend/agents/network_agent.py) | NetworkX explores example links from an in-memory dataset. |
| [Reports](backend/routes/reports.py) | The demo stores reports in process memory and can generate a PDF. Restarting the backend resets the data. It does not submit an official complaint. |

This prototype has no measured detection accuracy on a representative labelled dataset. Keep the service local. The dashboard, rule scores and graph are demonstrations.
