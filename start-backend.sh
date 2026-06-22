#!/bin/bash
# Rakshak AI – Start Backend
echo "🛡️ Starting Rakshak AI Backend..."
cd backend
pip install -r requirements.txt -q
python main.py
