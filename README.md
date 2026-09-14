# OddCraft portfolio landing

A responsive, dependency-free portfolio landing with a playable Dice Drop demo, dark/light themes and a FastAPI WebSocket backend for server-authoritative dice outcomes.

## Local preview

The landing works without a backend and falls back to browser CSPRNG for previewing:

```bash
npx serve .
```

For the production-style backend:

```bash
python -m venv .venv
.venv/bin/pip install -r backend/requirements.txt
.venv/bin/uvicorn backend.app:app --reload
```

Use a reverse proxy matching `deploy/nginx.conf` so `/demo/ws` reaches the backend.

## Before deployment

1. Replace `example.com` in `deploy/nginx.conf` with the real domain.
2. Replace the placeholder email, Upwork and LinkedIn links in `index.html`.
3. Copy the site to `/var/www/oddcraft` and install the Python dependencies in `/var/www/oddcraft/.venv`.
4. Install `deploy/oddcraft.service` into `/etc/systemd/system/`, enable it, and reload nginx.
5. Issue a TLS certificate with Certbot, then verify the WebSocket connection over `wss://`.

The page contains no analytics, trackers or cookie-dependent features.
