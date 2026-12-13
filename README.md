# IdeaForge

> **IdeaForge plans, explains, validates and tracks a software project from idea to launch. Coding tools write the code.**

![Backend CI](https://img.shields.io/badge/Backend%20CI-GitHub%20Actions-2088FF?style=flat-square&logo=githubactions&logoColor=white)
![Frontend CI](https://img.shields.io/badge/Frontend%20CI-GitHub%20Actions-2088FF?style=flat-square&logo=githubactions&logoColor=white)
[![Live Demo](https://img.shields.io/badge/Live%20Demo-Vercel-000000?style=flat-square&logo=vercel)](https://ideaforge-steel-alpha.vercel.app/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.115-009688?style=flat-square&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![React](https://img.shields.io/badge/React-18%20%2B%20Vite%205-61DAFB?style=flat-square&logo=react&logoColor=black)](https://react.dev/)

**Live App:** [https://ideaforge-steel-alpha.vercel.app/](https://ideaforge-steel-alpha.vercel.app/)

---

## Screenshots

> Add captured screenshots under `docs/screenshots/` using these exact filenames:

| Screen | File |
| :--- | :--- |
| Public Landing (Dark) | `docs/screenshots/landing-dark.png` |
| New Idea Generator | `docs/screenshots/generator.png` |
| Build Workspace | `docs/screenshots/build-workspace.png` |
| Execution Blueprint v2 | `docs/screenshots/blueprint-view.png` |
| Mobile Navigation Sheet (`375px`) | `docs/screenshots/mobile-sheet.png` |

---

## Features

- **Public Landing & Static Sample (`/`, `/sample`):** Product overview, interactive Build workspace preview, and a full read-only 20-section Execution Blueprint v2 sample without login or AI calls.
- **Adaptive Idea Scoping:** Enter an idea in plain language, pick your experience level (`Beginner`, `Intermediate`, `Advanced`), and answer 0–3 minimal clarifying questions only when scope is missing.
- **20-Section Execution Blueprint v2:** Problem statement, target users, assumptions, functional/non-functional requirements, user roles, MVP/future features, user flows, screens, tech stack, architecture & data flow, database schema, REST API design, folder tree, setup commands, phased implementation plan, testing plan, security plan, common mistakes, deployment plan, learning path, and launch checklist.
- **Build Workspace:** Server-persisted task execution tracking (`To do` / `In progress` / `Done`), "Up next" task card with test steps and done criteria, per-phase progress, and debounced developer notes.
- **Section Regeneration & AI Assistant:** Regenerate individual blueprint sections or ask contextual questions and apply proposed blueprint changes with one click.
- **Compare Ideas:** Evaluate 2–3 project ideas side-by-side on feasibility, timeline, complexity, risks, pros/cons, and an architect recommendation.
- **Document Exports:** Export printable **PDF**, **README.md**, **SRS**, **Synopsis**, and AI-assisted **Viva Questions** (lazy-loaded on demand).
- **Account Lifecycle & Quotas:** JWT authentication, password reset via hashed single-use tokens, daily per-user AI quota tracking (`Blueprints`, `Compare`, `AI chat`, `Regeneration`), JSON data export (`/account/export`), and full account deletion (`/account`).
- **Dark-First & Light Themes:** WCAG AA contrast (`>= 4.5:1`) in both themes, responsive from `360px` mobile to `1440px` desktop.

---

## Tech Stack

- **Frontend:** React 18, Vite 5, Vanilla CSS with design tokens, `jspdf` (lazy-loaded)
- **Backend:** FastAPI, SQLAlchemy 2.0, Alembic, Pydantic v2, `slowapi`, `bcrypt`, `pyjwt`
- **Database:** PostgreSQL (Neon in production) / SQLite (local development & CI)
- **AI Provider:** Groq API (`llama-3.3-70b-versatile`)
- **Deployment:** Vercel (frontend) + Render (backend)

---

## Architecture

```mermaid
flowchart LR
  Browser["React 18 + Vite SPA"] -->|"REST + Bearer JWT"| API["FastAPI Backend"]
  API -->|"SQLAlchemy + Alembic"| DB["PostgreSQL / Neon"]
  API -->|"HTTPS JSON + Retries"| Groq["Groq LLM API"]
  API -->|"Transactional Email"| Email["Resend / SMTP (Optional)"]
```

---

## Local Setup (Windows with Python 3.12)

### 1. Backend
```powershell
cd D:\ideaforge\backend
py -3.12 -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements-dev.txt
Copy-Item .env.example .env
# Fill in SECRET_KEY (32+ chars) and LLM_API_KEY in .env
python -m alembic -c alembic.ini upgrade head
python -m uvicorn main:app --reload --port 8000
```

### 2. Frontend
```powershell
cd D:\ideaforge\frontend
npm install
Copy-Item .env.example .env
# Set VITE_API_URL=http://localhost:8000 in .env
npm run dev
```

---

## Environment Variables

### Backend (`backend/.env`)
| Variable | Required | Description |
| :--- | :--- | :--- |
| `APP_ENV` | Yes | `development`, `testing`, or `production` |
| `SECRET_KEY` | Yes | JWT signing secret (min 32 characters) |
| `DATABASE_URL` | Prod | PostgreSQL URL (`sqlite:///./ideaforge.db` if empty in dev) |
| `LLM_API_KEY` | Yes | Groq API key (also accepts `GROQ_API_KEY`) |
| `LLM_PROVIDER` | No | Defaults to `groq` |
| `LLM_MODEL` | No | Defaults to `openai/gpt-oss-20b` / `llama-3.3-70b-versatile` |
| `CORS_ORIGINS` | Yes | Comma-separated allowed origins (no `*` in production) |
| `FRONTEND_URL` | No | Base URL used in password reset links |
| `EMAIL_PROVIDER` | No | `resend`, `postmark`, or `sendgrid` (logs to console in dev) |
| `EMAIL_API_KEY` | No | Provider API key for password reset emails |
| `AI_DAILY_PLAN_LIMIT` | No | Daily blueprint quota per user (default `10`) |
| `AI_DAILY_CHAT_LIMIT` | No | Daily AI chat quota per user (default `50`) |

### Frontend (`frontend/.env`)
| Variable | Required | Description |
| :--- | :--- | :--- |
| `VITE_API_URL` | No | Backend base URL (defaults to Render production URL) |

---

## Test Commands

### Backend (from `D:\ideaforge`)
```powershell
$env:APP_ENV="testing"
$env:SECRET_KEY="test_secret_key_at_least_32_characters_long_for_security_ci"
$env:DATABASE_URL="sqlite:///./ci_test.db"
$env:CORS_ORIGINS="http://localhost:5173"
$env:GROQ_API_KEY="mock_ci_groq_key_do_not_use_real"

backend\.venv\Scripts\python.exe backend\release_check.py
backend\.venv\Scripts\python.exe -m alembic -c backend\alembic.ini upgrade head
backend\.venv\Scripts\python.exe backend\test_security_hardening.py
backend\.venv\Scripts\python.exe backend\test_database_hardening.py
backend\.venv\Scripts\python.exe backend\test_auth_product_features.py
backend\.venv\Scripts\python.exe backend\test_blueprint_v2.py
backend\.venv\Scripts\python.exe backend\test_ai_reliability.py
backend\.venv\Scripts\python.exe backend\test_project_workspace.py
backend\.venv\Scripts\python.exe backend\test_security_data_freeze.py
```

### Frontend (from `D:\ideaforge\frontend`)
```powershell
npm run build
node test_stage1_components.mjs
node test_stage2_shell_and_pages.mjs
node test_stage3_build_workspace.mjs
node test_stage4_blueprint_docs_chat.mjs
node test_stage5_public_and_auth.mjs
node test_stage6_account_a11y_responsive.mjs
node test_theme_toggle.js
node test_progress_tracking.js
node test_project_workspace_frontend.js
node test_docs_export.mjs
node test_readme_export.mjs
node test_v2_exports_and_compatibility.mjs
```

---

## Deployment

See [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) and [docs/OPERATIONS.md](docs/OPERATIONS.md) for the full runbook:
1. Run `python backend/release_check.py`.
2. Run Alembic migrations (`alembic upgrade head`).
3. Deploy backend to Render and verify `/health` and `/ready`.
4. Deploy frontend to Vercel with `VITE_API_URL`.

---

## Design Decisions and Trade-offs

- **No React Router dependency:** Kept lightweight `window.history.pushState` routing for `/`, `/sample`, `/auth`, `/terms`, and `/privacy` to avoid extra bundle weight.
- **Server-authoritative workspace + blueprint-indexed normalization:** `useRoadmapProgress` normalizes phases by their blueprint array index (`normalizeWorkspacePhases`) so similarly named phases never collapse together while keeping backend task IDs and notes intact.
- **Client-side document exports:** PDF, README, SRS, and Synopsis generation run in the browser (lazy-loaded on demand), keeping server memory low and reducing initial JS bundle size from `759.91 kB` to `206.86 kB`.

## Known Limitations

- **Experience level selector:** Persisted in `localStorage` on the client; `POST /plan` still uses the existing backend skill-detection heuristic without a separate `experience_level` schema field.
- **Placeholder task actions:** `"Explain this task"` and `"Copy as prompt"` in the Build workspace are UI placeholders marked `"Soon"`.
- **In-memory rate limiting:** `slowapi` uses in-memory storage per worker instance rather than Redis.

## What I Would Improve Next

1. Add Redis-backed rate limiting and background job queues for long-running AI calls.
2. Wire `"Explain this task"` and `"Copy as prompt"` to contextual task-level endpoints.
3. Add Playwright browser E2E tests in CI across `360px` and `1440px` viewports.
