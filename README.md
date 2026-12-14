# 🚀 IKSF Universal Project Template Hub (Continuous Autonomous Edition)

Production-grade, reusable full-stack AI template combining the **IKSF Builders Handbook**, **Production AI Systems Engineering**, and the **Meta-Blueprint Autonomous Engine**.

### Tech Stack & Deployment Architecture
- **Managed Frontend:** Next.js 15 (App Router) + TypeScript + Tailwind v4 + TanStack Query + Zod ➔ **Deployed on Vercel** (`web/vercel.json`)
- **AI Backend:** Python 3.11+ (FastAPI + Pydantic v2 + Supabase Auth JWT Verification) ➔ **Deployed on Render** (`render.yaml`)
- **Database & Auth:** Supabase (PostgreSQL with strict Row Level Security, immutable role triggers, and `ai_runs` telemetry)
- **Testing & QA:** Pytest + TypeScript Strict + Production Next.js Build + Playwright E2E

---

## 🛡️ Master Template Isolation & Continuous Autonomous Execution

When `scaffold.py` is present, this folder is the **Master Template**. Do not build product code directly on template root files.
Open the folder in **Antigravity** and simply paste a **hackathon theme, raw requirements, or idea** (no special `/goal` prefix needed):

- **No Idea Yet? No Problem:** If you paste only a hackathon theme or problem constraints, Antigravity applies [`docs/meta-blueprint-protocol.md`](./docs/meta-blueprint-protocol.md) to pick the strongest non-wrapper AI concept automatically.
- **Uninterrupted Full Build & Live Provisioning by Default:** Antigravity clones into a standalone sibling folder (`../<project-slug>`), builds Chunks 1 → 4 continuously (DB, FastAPI AI, Next.js UI), passes `python verify_system.py` + code/security/QA gates, pushes a **public** GitHub repo (`gh`), creates or updates live **Supabase**, **Render**, and **Vercel** projects (non-secret wiring; you add private API keys), and generates `DEPLOYMENT_READY.md` + `FDE_BRIEF.md` without pausing at Day 1/Day 2.
- **Adapts to Existing Codebases:** If you paste an existing GitHub repo URL or local directory path, the engine fingerprints its native tech stack (Django, Vite, Express, Go, etc.), maps matching skills from Toby's 130+ catalog, and builds natively within that project's architecture rather than forcing Next.js/FastAPI onto it.
- **130+ Skills Harness:** Continuously scans and composes specialized skills (fintech ML, advanced UI/animations, data pipelines, agents, etc.) to guide every phase.

*(To pause after Chunk 1 intentionally for step-by-step walkthroughs, just add `"pause after Day 1"` in your message.)*

### Manual Scaffold Command (Standalone Outside Template)
```powershell
# Using Python
python scaffold.py "my-ai-app"

# Or using PowerShell
.\scaffold.ps1 "my-ai-app"
```
Duplicates this template into a clean sibling directory (`../my-ai-app`), initializes a fresh Git `main` branch, excludes `.env*` secrets and build caches, and leaves the master template clean.

---

## 🚀 Deployment & Verification Commands
See [`docs/deployment-guide.md`](./docs/deployment-guide.md) for Supabase + Render + Vercel setup.

```bash
# Run full automated verification gate from project root:
python verify_system.py

# Or individual checks:
# Backend (in backend/) -> pytest
# Frontend (in web/)    -> npm run typecheck && npm run build
```
