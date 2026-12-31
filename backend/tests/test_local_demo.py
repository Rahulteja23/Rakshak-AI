"""Exercise the local API without real recordings, personal data or model downloads."""

import io
import sys
import unittest
from pathlib import Path
from unittest.mock import Mock, patch

from agents import currency_agent
from fastapi.testclient import TestClient
from main import app
from PIL import Image


class LocalDemoTests(unittest.TestCase):
    def setUp(self):
        self.client = TestClient(app)
        self.addCleanup(self.client.close)

    def audio(self, data):
        return self.client.post(
            "/api/voice/analyze-audio",
            files={"file": ("clip.wav", data, "audio/wav")},
        )

    def scan(self, data):
        return self.client.post(
            "/api/currency/scan", files={"file": ("photo.png", data, "image/png")}
        )

    def test_startup_and_dashboard(self):
        self.assertEqual(self.client.get("/health").json()["status"], "ok")
        spec = self.client.get("/openapi.json").json()
        for path in (
            "/api/dashboard/stats",
            "/api/dashboard/trends",
            "/api/dashboard/alerts",
            "/api/dashboard/heatmap",
        ):
            with self.subTest(path=path):
                self.assertIn(path, spec["paths"])
                self.assertEqual(self.client.get(path).status_code, 200)

    def test_corrupt_image_cannot_produce_an_authenticity_result(self):
        for payload in (b"", b"no pixels here"):
            with self.subTest(payload=payload):
                response = self.scan(payload)
                self.assertEqual(response.status_code, 422)
                self.assertEqual(set(response.json()), {"detail"})

    def test_missing_image_engine(self):
        with patch.object(currency_agent, "CV_AVAILABLE", False):
            response = self.scan(b"content")
        self.assertEqual(response.status_code, 503)
        self.assertNotIn("is_genuine", response.json())

    def test_decodable_image_runs_six_checks(self):
        data = io.BytesIO()
        Image.new("RGB", (160, 90), "grey").save(data, "PNG")
        response = self.scan(data.getvalue())
        self.assertEqual(response.status_code, 200, response.text)
        self.assertEqual(len(response.json()["suspicious_features"]), 6)
        self.assertIn("Authenticity is undetermined", response.json()["verdict"])

    def test_empty_audio_and_unavailable_transcription(self):
        with patch.dict(sys.modules, {"whisper": None}):
            self.assertEqual(self.audio(b"").status_code, 422)
            result = self.audio(b"clip")
        self.assertEqual(result.status_code, 503)
        self.assertEqual(set(result.json()), {"detail"})

    def test_failed_transcription_cleans_up_without_sample_data(self):
        whisper = Mock()
        transcribe = whisper.load_model.return_value.transcribe
        transcribe.side_effect = [RuntimeError("decoder failed"), {}, {"text": "  "}]
        with patch.dict(sys.modules, {"whisper": whisper}):
            for _ in range(3):
                response = self.audio(b"synthetic")
                self.assertEqual(response.status_code, 422)
                self.assertNotIn("transcript", response.json())
                self.assertFalse(Path(transcribe.call_args.args[0]).exists())

    def test_valid_transcript_is_preserved(self):
        text = "Please bring the science notebook to class."
        whisper = Mock()
        whisper.load_model.return_value.transcribe.return_value = {"text": text}
        with patch.dict(sys.modules, {"whisper": whisper}):
            result = self.audio(b"synthetic")
        self.assertEqual(result.status_code, 200)
        self.assertEqual(result.json()["transcript"], text)
        demo = self.client.get("/api/voice/demo-transcript").json()["transcript"]
        self.assertTrue(demo)
        self.assertNotEqual(text, demo)

    def test_manual_transcript_and_message_paths(self):
        text = "Next week the book club meets in the library."
        response = self.client.post(
            "/api/voice/analyze-text", data={"transcript": text}
        )
        self.assertEqual(response.json()["transcript"], text)
        analysis = self.client.post("/api/scam/analyze", json={"text": text})
        self.assertEqual(analysis.status_code, 200, analysis.text)
        self.assertIn("risk_score", analysis.json())
