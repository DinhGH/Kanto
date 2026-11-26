# Kanto

Kanto is an e-commerce storefront for curated desk and carry goods, with a frontend catalog and a backend API.

## Project structure

- `frontend/` — Vite + React frontend
- `backend/` — Express + Prisma backend API
- `docs/` — product, architecture, API, security, and testing documentation

## Requirements

- Node.js 20 or newer
- PostgreSQL

## Setup

1. Install dependencies in both applications:

   ```powershell
   cd backend
   npm install
   cd ..\frontend
   npm install
   ```

2. Copy `backend/.env.example` to `backend/.env` and fill in the required backend values. The example also contains the frontend `VITE_*` configuration.

3. Configure the frontend API proxy for local development with `VITE_DEV_API_PROXY`, which defaults to `http://localhost:4000`.

## Development

Start the backend from `backend/`:

```powershell
npm run dev
```

Start the frontend from `frontend/`:

```powershell
npm run dev
```

For backend test commands, see `backend/package.json`. Frontend end-to-end tests are configured in `frontend/playwright.config.ts`.

## Security

Do not commit `.env` files, credentials, API keys, or payment secrets. Use the example environment file as the configuration template.
