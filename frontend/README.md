# Healthcare Dashboard — Frontend

React + TypeScript + Vite frontend for the Healthcare Dashboard. Uses Tailwind CSS, React Query, and React Router.

## Prerequisites

- Node.js 18+
- Backend API running at http://localhost:8000 (see root [README](../README.md))

## Running Locally

```bash
npm install
npm run dev
```

- **App:** http://localhost:5173

To bind to all network interfaces (e.g. access from another device on your network):

```bash
npm run dev -- --host
```

The dev server proxies `/api` requests to the backend at `http://localhost:8000`.

## Running with Docker

From the project root:

```bash
docker-compose up
```

The frontend runs at http://localhost:5173. The API proxy is configured to reach the backend container.

## Scripts

| Command       | Description                    |
|---------------|--------------------------------|
| `npm run dev` | Start dev server (port 5173)   |
| `npm run build` | Type-check and build for production |
| `npm run preview` | Preview production build locally |
| `npm run lint` | Run ESLint                     |
