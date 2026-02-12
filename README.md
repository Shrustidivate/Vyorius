# WebSocket Kanban Board (Scaffold)

This repo contains a realtime Kanban board powered by Socket.IO, React, Vitest, and Playwright.

## Requirements

- Node.js 18+
- npm 9+

## Project structure

- `backend/` Express + Socket.IO server
- `frontend/` React + Vite client, tests, and Playwright

## Quick start

### 1) Backend

```bash
cd backend
npm install
npm run dev
```

The server runs on `http://localhost:4000`.

### 2) Frontend

```bash
cd frontend
npm install
npm run dev
```

The app runs on `http://localhost:5173`.

## Environment variables

Backend:

- `PORT` (default `4000`)
- `CLIENT_ORIGIN` (default `http://localhost:5173`)

Frontend:

- `VITE_SOCKET_URL` (default `http://localhost:4000`)

## WebSocket events

- `sync:tasks` sends all tasks on connect
- `task:create` adds a new task
- `task:update` updates a task
- `task:move` moves a task between columns
- `task:delete` removes a task

Server broadcasts:

- `task:created`
- `task:updated`
- `task:moved`
- `task:deleted`

## Tests

### Unit + integration (Vitest)

```bash
cd frontend
npm run test
```

### E2E (Playwright)

```bash
cd frontend
npx playwright install
npm run test:e2e
```

Playwright assumes the backend and frontend are already running.

### Test reset endpoint

The backend exposes `POST /reset` to clear in-memory tasks for deterministic E2E tests.

## Notes

- Drag and drop uses the HTML5 Drag and Drop API.
- Attachments are stored in memory as data URLs (simulated storage).
- Progress chart updates in realtime via WebSockets.
