# Backend (API)

Express + Prisma API for the Online Learning Platform.

## Requirements

- Node.js 20+
- PostgreSQL 14+

## Environment

Copy `.env.example` to `.env` and update values:

```
PORT=4000
NODE_ENV=development
FRONTEND_ORIGIN=http://localhost:3000
COOKIE_DOMAIN=localhost
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/online_learning?schema=public
JWT_ACCESS_SECRET=replace-with-strong-access-secret
JWT_REFRESH_SECRET=replace-with-strong-refresh-secret
```

Notes:
- API base path is `/api` (see `src/app.ts`).
- CORS allows `FRONTEND_ORIGIN` and includes credentials (cookies).
- Cookies are HTTP-only with `SameSite=lax`. In production, configure `COOKIE_DOMAIN`.

## Install

```
npm install
```

## Database

Generate client and run migrations:

```
npm run prisma:generate
npm run prisma:migrate
```

(Optional) Open Prisma Studio:

```
npm run prisma:studio
```

(Optional) Seed data (if implemented):

```
npm run seed
```

## Run

Development:

```
npm run dev
```

Build + start:

```
npm run build
npm run start
```

Server will listen on `http://localhost:4000` by default.
