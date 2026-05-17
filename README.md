# Peblo Notes

Peblo Notes is a full-stack notes application with authentication, note management, AI summaries, public sharing, and simple productivity insights.

## Features

- User signup and login with JWT authentication
- Protected frontend routes
- Create, view, update, delete, and archive notes
- Tag-based note organization
- Keyword search and tag filtering
- AI-generated summaries, action items, and suggested titles
- Public share links for notes
- Dashboard insights for notes, tags, AI usage, and activity

## Architecture

The app is split into a React frontend and an Express backend.

Backend:
- Node.js and Express
- PostgreSQL database
- JWT authentication
- bcrypt password hashing
- OpenAI-compatible LLM integration
- Helmet, CORS, and rate limiting

Frontend:
- React with Vite
- React Router
- Axios API client
- Tailwind CSS
- Context-based auth state

## Project Structure

```text
.
├── server.js
├── db.js
├── authRoutes.js
├── notesRoutes.js
├── aiRoutes.js
├── shareRoutes.js
├── dashboardRoutes.js
├── authMiddleware.js
├── aiService.js
├── package.json
├── .env.example
├── SAMPLE_API_RESPONSES.md
└── frontend/
    ├── src/
    ├── public/
    ├── package.json
    └── vite.config.js
```

## Environment Variables

Create a `.env` file in the project root using `.env.example` as a template.

```env
DATABASE_URL=
JWT_SECRET=
JWT_EXPIRY=7d
LLM_API_KEY=
OPENAI_MODEL=gpt-4o-mini
PORT=5000
NODE_ENV=development
```

Do not commit real secrets or API keys.

## Install

Install backend dependencies:

```bash
npm install
```

Install frontend dependencies:

```bash
cd frontend
npm install
```

## Run Locally

Start the backend from the project root:

```bash
npm run dev
```

Start the frontend from the `frontend` folder:

```bash
npm run dev
```

The backend runs on `http://localhost:5000`.
The Vite frontend usually runs on `http://localhost:5173`.

## Test

Run backend tests from the project root:

```bash
npm test
```

Run frontend linting:

```bash
cd frontend
npm run lint
```

Build the frontend:

```bash
cd frontend
npm run build
```

## API Overview

- `POST /api/auth/signup`
- `POST /api/auth/login`
- `GET /api/notes`
- `POST /api/notes`
- `GET /api/notes/:id`
- `PATCH /api/notes/:id`
- `DELETE /api/notes/:id`
- `POST /api/ai/summarize/:noteId`
- `POST /api/share/:noteId`
- `GET /api/share/:shareToken`
- `GET /api/dashboard/insights`
- `GET /api/dashboard/stats`

See `SAMPLE_API_RESPONSES.md` for example API responses and sample AI output.

## Database Design

The PostgreSQL schema is initialized in `db.js`. It includes:

- `users`
- `notes`
- `tags`
- `note_tags`
- `ai_summaries`
- `public_shares`
- `activity_logs`

## Notes

The app can run locally from a clean clone after dependencies are installed and the environment variables are configured.
