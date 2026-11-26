# Simple Flask server: serves the frontend and proxies LLM calls
# so the API key stays on the server.
#
# Setup:
#   pip install flask requests
#   export ANTHROPIC_API_KEY="your-key"     (Windows: set ANTHROPIC_API_KEY=your-key)
#   python server.py
# Open http://localhost:3000

import os

import requests
from flask import Flask, jsonify, request, send_from_directory

app = Flask(__name__)


# console.anthropic.com 

# API_KEY = os.environ.get("ANTHROPIC_API_KEY")
API_URL = "https://api.anthropic.com/v1/messages"
BASE_DIR = os.path.dirname(os.path.abspath(__file__))


@app.route("/")
def index():
    return send_from_directory(BASE_DIR, "index.html")


@app.route("/script.js")
def script():
    return send_from_directory(BASE_DIR, "script.js")


@app.route("/api/generate", methods=["POST"])
def generate():
    data = request.get_json(silent=True) or {}
    system = data.get("system")
    user = data.get("user")

    if not system or not user:
        return jsonify({"error": "Bad request"}), 400

    if not API_KEY:
        return jsonify({"error": "API key not set on server"}), 500

    try:
        api_res = requests.post(
            API_URL,
            headers={
                "Content-Type": "application/json",
                "x-api-key": API_KEY,
                "anthropic-version": "2023-06-01",
            },
            json={
                "model": "claude-sonnet-5-5",
                "max_tokens": 1000,
                "system": system,                             # system role
                "messages": [{"role": "user", "content": user}],  # user role
            },
            timeout=60,
        )
    except requests.RequestException:
        return jsonify({"error": "Server error"}), 500

    if not api_res.ok:
        # Pass the status through (e.g. 429 rate limit) so the frontend can react
        return jsonify({"error": "LLM API error"}), api_res.status_code

    result = api_res.json()
    content = result.get("content") or [{}]
    text = content[0].get("text", "")
    return jsonify({"text": text})


if __name__ == "__main__":
    app.run(port=3000, debug=True)