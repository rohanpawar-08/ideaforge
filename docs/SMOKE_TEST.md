# IdeaForge — Final Smoke Test Checklist

## 1. Automated Verification (Confirmed from Code & Test Suites)

| Check | Status | Verified By |
| :--- | :--- | :--- |
| Production build & code splitting (`206.86 kB` initial JS) | PASS | `npm run build` |
| Tokens, fonts, Google Fonts, >= 4.5:1 WCAG AA contrast | PASS | `test_stage1_components.mjs` |
| App shell (`248px` sidebar, mobile sheet, usage card) | PASS | `test_stage2_shell_and_pages.mjs` |
| Build workspace 4x2 phase grouping & V1 compatibility | PASS | `test_stage3_build_workspace.mjs` |
| Blueprint 8 groups, duplicate numbering fix, Documents, AI chat | PASS | `test_stage4_blueprint_docs_chat.mjs` |
| Landing, `/sample`, Auth, `/terms`, `/privacy`, SEO meta | PASS | `test_stage5_public_and_auth.mjs` |
| Account restyle, WCAG AA focus/motion, responsive CSS | PASS | `test_stage6_account_a11y_responsive.mjs` |
| Theme toggle & persistence | PASS | `test_theme_toggle.js` |
| Progress tracking & workspace persistence | PASS | `test_progress_tracking.js`, `test_project_workspace_frontend.js` |
| PDF, README, SRS, Synopsis, Viva exports & V1 compat | PASS | `test_docs_export.mjs`, `test_readme_export.mjs`, `test_v2_exports_and_compatibility.mjs` |
| Backend release safety, Alembic head, secret scan | PASS | `backend/release_check.py` |
| Multi-user isolation, 401 guards, failed-AI quota, reset token, delete | PASS | `backend/test_security_data_freeze.py` + CI suites |

---

## 2. Manual Phone Smoke Checklist (Test on Real Mobile Device / 375px)

1. **Public Landing & `/sample`:**
   - Open `/` on your phone. Verify no horizontal page scroll, hero heading scales cleanly, preview card stacks, and `/sample` opens a full read-only blueprint.
2. **Signup & Login (`/auth`):**
   - Create a new account (password >= 6 chars) and verify you land in the app shell.
   - Log out and log back in with the same credentials.
3. **Forgot / Reset Password:**
   - Click `Forgot password?`, submit your email, and verify the reset flow (or console reset link in local dev) resets the password (>= 8 chars) and rejects reuse of the same token.
4. **Generate Blueprint (`New idea`):**
   - Tap an example chip, select an experience level, tap `Generate blueprint`, answer any clarifying question, and verify the Build workspace opens with all phases in order.
5. **Tick Tasks & Notes:**
   - Cycle a task status (`To do -> In progress -> Done`), open the task detail drawer, add a note, refresh the page, and confirm both status and note persist.
6. **Theme Toggle:**
   - Switch between dark and light themes in the mobile top bar, refresh, and confirm the theme persists with readable contrast.
7. **Export PDF & README:**
   - Open the `Documents` tab, tap `Download` on **PDF** and **README**, and confirm both files download cleanly.
8. **AI Assistant Apply Change:**
   - Open `AI assistant`, send `"Simplify week 3"`, tap `Apply Change` when proposed, and confirm the blueprint updates.
9. **Account Export & Delete:**
   - Open `Account`, tap `Export data (JSON)` and verify the JSON download contains your profile and projects.
   - Use **Danger zone** to delete a test account (`DELETE` + password) and confirm login is blocked afterward.
10. **Second-Account Isolation:**
    - Sign in as a second user and confirm `My projects` does not show the first user's projects.
