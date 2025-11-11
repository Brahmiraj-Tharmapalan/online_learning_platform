# Frontend (Next.js)

Next.js 16 app for the Online Learning Platform. Talks to the backend API via `NEXT_PUBLIC_API_URL` and uses cookies for auth.

## Requirements

- Node.js 20+

## Install

```
npm install
```

## Environment

Create `.env.local` in this folder:

```
NEXT_PUBLIC_API_URL=http://localhost:4000/api
```

Notes:
- The API base path is `/api` and the backend defaults to port `4000`.
- Auth uses HTTP-only cookies; credentials are included on requests.

## Development

```
npm run dev
```

Open http://localhost:3000

## Build and start

```
npm run build
npm run start
```

## Quality

```
npm run lint    # Biome checks
npm run format  # Biome format write
```
