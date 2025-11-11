# Online Learning Platform

A full-stack online learning platform with a Next.js frontend and an Express + Prisma backend.

## Stack

- Frontend: Next.js 16, React 19, Tailwind CSS 4
- Backend: Node.js/Express, Prisma ORM, PostgreSQL
- Auth: JWT (access + refresh) with HTTP-only cookies

## Monorepo layout

- frontend/ — Next.js app (port 3000 by default)
- backend/ — Express API (port 4000 by default, base path `/api`)

## Prerequisites

- Node.js 20+ and npm (or pnpm/yarn/bun)
- PostgreSQL 14+ and a database available

## Quick start (local)

1) Clone and install dependencies

- In `frontend/`: `npm install`
- In `backend/`: `npm install`

2) Configure environment variables

- Copy `backend/.env.example` to `backend/.env` and fill values
- Copy `frontend/.env.local.example` to `frontend/.env.local`

Minimum required values:

- Backend `.env`
  - DATABASE_URL=postgresql://USER:PASSWORD@HOST:PORT/DBNAME?schema=public
  - JWT_ACCESS_SECRET=replace-with-strong-secret
  - JWT_REFRESH_SECRET=replace-with-strong-secret
  - FRONTEND_ORIGIN=http://localhost:3000
  - PORT=4000

- Frontend `.env.local`
  - NEXT_PUBLIC_API_URL=http://localhost:4000/api

3) Prepare the database (backend)

- From `backend/`:
  - `npm run prisma:generate`
  - `npm run prisma:migrate` (creates and applies a dev migration)
  - `npm run seed` (optional, if a seed is provided)

4) Run apps

- Backend: from `backend/` run `npm run dev` (listens on http://localhost:4000)
- Frontend: from `frontend/` run `npm run dev` (serves http://localhost:3000)

Open http://localhost:3000. The frontend will call the API at `NEXT_PUBLIC_API_URL`.

## Useful scripts

- Frontend
  - `npm run dev` — start Next.js dev server
  - `npm run build` — build for production
  - `npm run start` — start production server
  - `npm run lint` — run Biome checks
  - `npm run format` — format with Biome

- Backend
  - `npm run dev` — start Express with ts-node-dev
  - `npm run build` — compile TypeScript
  - `npm run start` — run compiled server
  - `npm run prisma:generate` — generate Prisma client
  - `npm run prisma:migrate` — create/apply migrations (dev)
  - `npm run prisma:studio` — open Prisma Studio
  - `npm run seed` — seed database (if implemented)

## Configuration details

- API base path: `/api`
- CORS: configured to allow `FRONTEND_ORIGIN` and send credentials (cookies).
- Cookies: HTTP-only with `SameSite=lax`. In production set `COOKIE_DOMAIN` accordingly.

## Troubleshooting

- 401/403 from API: ensure cookies are allowed and `FRONTEND_ORIGIN` matches the site origin.
- Network errors from frontend: confirm `NEXT_PUBLIC_API_URL` points to the backend (`/api` path included) and the backend is running on the specified port.
- Prisma errors: verify `DATABASE_URL` is correct and database is reachable.
