# Persona3D

An experimental 3D avatar you can chat with. Messages go to an LLM, and the reply is shown in the chat and spoken aloud by a Three.js avatar that animates while it talks.

**Status:** Level 2 of 5 (partly done). See the [roadmap](docs/levels.md).

## Features

- Chat with an LLM through an Express backend (Groq by default, any OpenAI-compatible API works)
- 3D avatar rendered with Three.js: drag to rotate, scroll to zoom, click the model for a reaction
- Replies spoken with the browser's text-to-speech, with a voice on/off toggle
- Avatar animates while speaking
- Chat history stored in PostgreSQL and reloaded on page load, with a "Clear chat" button
- Backend health indicator in the header

## Tech stack

| Layer | Technology |
| --- | --- |
| Frontend | Vue 3, Vite, Vue Router, Three.js |
| Backend | Node.js, Express |
| Database | PostgreSQL (Neon) |
| LLM | Groq API (OpenAI-compatible) |
| Voice | Browser `speechSynthesis` |

## Getting started

### Prerequisites

- Node.js 18 or newer
- A PostgreSQL database (a free [Neon](https://neon.tech) project works)
- An LLM API key, for example from [Groq](https://console.groq.com)

### 1. Install dependencies

```bash
cd backend && npm install
cd ../frontend && npm install
```

### 2. Configure the backend

Create `backend/.env`:

```bash
DATABASE_URL=postgresql://user:password@host:5432/dbname?sslmode=verify-full
LLM_API_KEY=your-api-key
LLM_MODEL=openai/gpt-oss-20b

# Optional
PORT=3000
LLM_API_BASE=https://api.groq.com/openai/v1/chat/completions
```

`.env` files are gitignored. Never commit them.

### 3. Run

Start the backend first, then the frontend, in two terminals:

```bash
# Terminal 1
cd backend && npm run dev

# Terminal 2
cd frontend && npm run dev
```

Open the URL Vite prints (usually http://localhost:5173). The login is a placeholder, so any input works.

## Configuration

| Variable | Where | Description | Default |
| --- | --- | --- | --- |
| `DATABASE_URL` | backend | Postgres connection string | none (required) |
| `LLM_API_KEY` | backend | LLM provider API key | none (required) |
| `LLM_MODEL` | backend | Model ID | `llama-3.1-8b-instant` (retired by Groq, set this explicitly) |
| `LLM_API_BASE` | backend | Chat completions endpoint | Groq |
| `PORT` | backend | Server port | `3000` |
| `VITE_API_URL` | frontend | Backend URL | `http://localhost:3000` |

## API

| Method | Route | Description |
| --- | --- | --- |
| GET | `/health` | Uptime and status |
| POST | `/chat` | Send message history, get the LLM reply (saved to the database) |
| GET | `/history` | Last 50 messages of the default conversation |
| POST | `/clear-history` | Delete the conversation's messages |

## Project structure

```text
Persona3d/
├── backend/
│   └── src/
│       ├── index.js        # Express routes and LLM call
│       └── db.js           # PostgreSQL access
├── frontend/
│   ├── public/models/      # Avatar .glb model
│   └── src/
│       ├── views/          # AppView (chat + avatar), LoginView
│       ├── components/     # AvatarCanvas, ChatMessages, ChatInput
│       ├── router/
│       └── style.css       # Global styles
└── docs/
    └── levels.md           # Roadmap
```

## Roadmap

| Level | Name | Status |
| :---: | --- | :---: |
| 1 | Basic Avatar | ✅ Done |
| 2 | Talking Avatar | 🟡 Partially done |
| 3 | Realistic Animation | ⬜ Not started |
| 4 | Interactive Persona | ⬜ Not started |
| 5 | Advanced Persona | ⬜ Not started |

Details for each level are in [docs/levels.md](docs/levels.md).

## License

MIT. See [LICENSE](LICENSE).
