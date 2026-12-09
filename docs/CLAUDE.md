# Persona3D

An experimental 3D avatar + AI chat app. A Three.js avatar speaks LLM replies using the browser's text-to-speech. The roadmap is in `docs/levels.md`; the project is currently in **Level 2** (partly done), with Level 3 (realistic animation) planned next.

## Stack

- **Frontend:** Vue 3, Vite, Vue Router, Three.js (`frontend/`)
- **Backend:** Node.js, Express, PostgreSQL via `pg` (`backend/`)
- **LLM:** OpenAI-compatible chat API, Groq by default
- **Hosting:** backend on Render, database on Neon

## Running locally

Install once with `npm install` in both `backend/` and `frontend/`, then start the backend first and the frontend second, each with `npm run dev`.

The backend reads `backend/.env`, which is gitignored:

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | Postgres connection string (required, use `sslmode=verify-full` for Neon) |
| `LLM_API_KEY` | LLM provider API key (required) |
| `LLM_MODEL` | Model ID (default in code is `llama-3.1-8b-instant`, which Groq retired; use `openai/gpt-oss-20b`) |
| `LLM_API_BASE` | Chat completions URL (default is Groq's) |
| `PORT` | Default `3000` |

The frontend uses `VITE_API_URL` (default `http://localhost:3000`).

## Code map

- `backend/src/index.js`: routes `/health`, `/chat`, `/history`, `/clear-history` and the LLM call
- `backend/src/db.js`: Postgres access (single default conversation)
- `frontend/src/views/AppView.vue`: main screen (chat, TTS, backend status)
- `frontend/src/components/AvatarCanvas.vue`: Three.js scene, model loading, animation loop
- `frontend/public/models/`: the `.glb` avatar model
- `frontend/src/style.css`: global styles

## Notes

- Login is fake (a token in `localStorage`), not real authentication.
- Never commit `.env` files or print their values.

## Agent skills

### Issue tracker

Issues live in Persona3d's GitHub Issues (uses the `gh` CLI); external PRs are not a triage surface. See `docs/agents/issue-tracker.md`.

### Triage labels

Default label vocabulary: `needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`, used as-is. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context layout: one `CONTEXT.md` + `docs/adr/` at the repo root. See `docs/agents/domain.md`.
