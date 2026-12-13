# IdeaForge — Engineering Interview Notes

Short, honest answers grounded in the actual codebase.

---

### 1. How does authentication work end-to-end?
- **Signup/Login (`POST /auth/signup`, `POST /auth/login` in `backend/main.py`):** Passwords are hashed with `bcrypt`. On success, the backend issues a 24-hour HS256 JWT (`pyjwt`) signed with `SECRET_KEY` (enforced >= 32 characters in production).
- **Frontend (`frontend/src/hooks/useAuth.js`, `services/api.js`):** Stores the JWT in `localStorage` (`ideaforge_token`), sends `Authorization: Bearer <token>` on protected calls, and triggers `logout` on `401 Unauthorized`.

### 2. How do password reset tokens stay secure?
- `POST /auth/forgot-password` generates a random URL-safe token (`secrets.token_urlsafe`), stores only its **SHA-256 hash** in `password_reset_tokens` with an expiry timestamp, and invalidates prior active tokens for that user.
- `POST /auth/reset-password` verifies the hash, checks expiry and `used_at is None`, updates the bcrypt password hash, and marks the token used (single-use). Nonexistent emails return the exact same `200` message to prevent account enumeration.

### 3. How is multi-user data isolation enforced?
- Every user-owned query (`GET /roadmaps`, `GET /roadmaps/{id}`, `DELETE /roadmaps/{id}`, `GET /roadmaps/{id}/workspace`, `PATCH /roadmaps/{id}/tasks/{task_id}`, `POST /roadmaps/{id}/ask`, `POST /roadmaps/{id}/regenerate`, `POST /roadmaps/{id}/viva`) filters by `models.Roadmap.user_id == current_user.id` and returns `404` if not found.
- `GET /account/export` and `DELETE /account` scope all queries to `current_user.id`.

### 4. How does the AI quota system work, and how are failed calls handled?
- `ai_usage_events` logs every AI action (`plan`, `compare`, `regenerate`, `chat`, `viva`) with `success` boolean and token counts.
- `check_daily_user_limit` in `backend/services/ai_service.py` counts events for the current UTC day where `success == True` against per-action limits (`AI_DAILY_PLAN_LIMIT=10`, `AI_DAILY_CHAT_LIMIT=50`, etc.). Failed AI calls (`success=False`) are logged for observability but do **not** consume daily user quota.

### 5. How do you make Groq LLM JSON responses reliable?
- `backend/services/ai_service.py` + `backend/blueprint_v2.py` wrap LLM calls with timeouts (`AI_REQUEST_TIMEOUT`), bounded retries on transient `429`/`502`/`503` errors, structured JSON extraction (stripping markdown fences), a corrective retry if JSON parsing fails, and `normalize_blueprint_v2` / `validate_blueprint_v2_schema` to guarantee all 20 sections exist with safe defaults.

### 6. How do database migrations work without data loss?
- Alembic (`backend/alembic/versions/`) manages all schema changes (`0001_baseline_schema` through `0004_project_task_states`).
- `Base.metadata.create_all` and raw `ALTER TABLE` are intentionally absent from `backend/main.py` startup, verified by `backend/release_check.py` (`alembic check` asserts zero drift between `models.py` and the migration head).

### 7. How did you fix the Build workspace phase-grouping bug?
- Previously, phases could collapse if derived `phase_key` labels collided across phases.
- `normalizeWorkspacePhases` in `frontend/src/utils/workspaceNormalize.js` groups tasks strictly by their own blueprint array index (`phase-1`..`phase-N`), matching persisted server task states by `task_id` / normalized title while recomputing per-phase and overall totals.

### 8. How does account deletion guarantee no orphaned data?
- `DELETE /account` in `backend/main.py` verifies the user's current password, then explicitly deletes `ProjectTaskState`, `Roadmap`, `PasswordResetToken`, `AIUsageEvent`, and `User` inside a single SQLAlchemy transaction (`db.commit()` / `db.rollback()` on error).

### 9. How did you optimize frontend bundle size?
- Heavy routes (`RoadmapPage`, `SampleBlueprintPage`, `AccountPage`, `ComparePage`, `HistoryPage`, `LegalPage`, `AuthPage`) use `React.lazy` + `Suspense`, and export modules (`exportPdf` with `jspdf`/`html2canvas`, `docsExport`, `generateReadme`) are dynamically imported only when clicked.
- Initial JS bundle dropped from `759.91 kB` (`235.23 kB` gzip) to `206.86 kB` (`65.03 kB` gzip).

### 10. What breaks first at 1,000+ concurrent users?
1. **In-memory rate limiter (`slowapi`) & per-process AI lock (`acquire_user_ai_lock`):** Works on a single Render instance, but wouldn't share state across multiple horizontal workers without Redis.
2. **Synchronous FastAPI route handlers calling Groq:** Long LLM calls hold worker threads; moving to async HTTP (`httpx.AsyncClient`) or a background task queue (e.g., Celery/ARQ + SSE/polling) would prevent worker starvation.
3. **SQLite in local dev:** Works for single-user testing, whereas production already uses PostgreSQL/Neon with connection pooling.
