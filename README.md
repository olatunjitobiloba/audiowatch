# AudioWatch

**Intelligent Broadcast Audio Observability Platform** for YouTube livestreams and recorded broadcasts.

## Features
- **3 Monitoring Modes:** Real-time livestream monitoring, post-stream analysis, and historical video audits.
- **Hybrid DSP + AI Engine (`backend/`):** Detects audio loss (`< -50 dBFS`), clipping, excessive loudness, low volume, sudden volume drops, 50Hz/60Hz electrical hum, stereo imbalance, and poor speech quality (MOS).
- **Context-Aware Rules:** `speech`, `music`, and `quiet` modes to eliminate alert fatigue.
- **Telegram Alerting & Prometheus Metrics:** Deduplicated Telegram notifications with recovery alerts + `/metrics` endpoint for Grafana.
- **Live Observability Dashboard (`web/`):** Next.js 15 dashboard with LUFS/MOS KPIs and clickable YouTube timestamped anomaly links.

## Stack
- **Frontend:** Next.js 15 (App Router), Tailwind CSS, TypeScript
- **Backend:** Python, FastAPI, Pydantic v2, NumPy, pytest
- **Database:** Supabase PostgreSQL with Row-Level Security (`backend/schema.sql`)
