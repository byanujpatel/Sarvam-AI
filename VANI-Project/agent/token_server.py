"""
Token server — serves LiveKit access tokens to the frontend.
Run alongside the agent:
  Terminal 1: uv run python main.py dev
  Terminal 2: uv run python token_server.py

GET /token?room=<room>&identity=<identity>
Returns: { "token": "<jwt>", "url": "<livekit_url>" }
"""

import os
from http.server import BaseHTTPRequestHandler, HTTPServer
from urllib.parse import urlparse, parse_qs
import json

from dotenv import load_dotenv
from livekit.api import AccessToken, VideoGrants

load_dotenv()

LIVEKIT_URL = os.environ["LIVEKIT_URL"]
LIVEKIT_API_KEY = os.environ["LIVEKIT_API_KEY"]
LIVEKIT_API_SECRET = os.environ["LIVEKIT_API_SECRET"]


class TokenHandler(BaseHTTPRequestHandler):
    def log_message(self, format, *args):
        print(f"[token-server] {format % args}")

    def do_OPTIONS(self):
        self.send_response(200)
        self._cors_headers()
        self.end_headers()

    def do_GET(self):
        parsed = urlparse(self.path)
        if parsed.path != "/token":
            self.send_response(404)
            self.end_headers()
            return

        params = parse_qs(parsed.query)
        room = params.get("room", ["vani-room"])[0]
        identity = params.get("identity", ["student"])[0]

        token = (
            AccessToken(LIVEKIT_API_KEY, LIVEKIT_API_SECRET)
            .with_grants(VideoGrants(room_join=True, room=room))
            .with_identity(identity)
            .with_name(identity)
            .to_jwt()
        )

        body = json.dumps({"token": token, "url": LIVEKIT_URL}).encode()
        self.send_response(200)
        self._cors_headers()
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def _cors_headers(self):
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")


class ReusableHTTPServer(HTTPServer):
    allow_reuse_address = True


if __name__ == "__main__":
    server = ReusableHTTPServer(("localhost", 7880), TokenHandler)
    print("[token-server] Listening on http://localhost:7880")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\n[token-server] Shutting down...")
        server.server_close()
