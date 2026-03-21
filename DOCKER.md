# Clip Farm Backend – Docker Deployment

Runs the Clip Farm backend on **host port 2016** and an ngrok tunnel (keeps running in background).

## Prerequisites

- Docker and Docker Compose installed
- `server/.env` created from `server/.env.example` (add `NGROK_AUTHTOKEN` for the tunnel – get it at ngrok.com)

## Quick Start

```bash
# From repo root
cp server/.env.example server/.env
# Edit server/.env with your values

docker compose up -d
```

Backend will be at `http://localhost:2016` (or `http://<server-ip>:2016`).

## Commands

| Command | Description |
|---------|-------------|
| `docker compose up -d` | Start in background |
| `docker compose down` | Stop and remove |
| `docker compose logs -f` | Follow logs |
| `docker compose ps` | Check status |

## Production (Ubuntu server)

1. Clone the repo
2. Copy `server/.env.example` → `server/.env` and fill in values
3. Run `docker compose up -d`
4. Configure reverse proxy (Nginx, Cloudflare Tunnel, etc.) to point to port 2016

## Optional: YouTube cookies

For age-restricted or problematic videos, you can use a cookies file. Uncomment the `volumes` block in `docker-compose.yml` and ensure the file exists at the host path.

## Port

Host port **2016** is used to avoid conflicts with other services (3000, 5000, etc.).
