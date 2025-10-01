# SynapHack Backend (Express + TypeScript + Prisma + SQLite)

A simple backend for SynapHack: manage hackathon events, user auth, registrations, and teams.

## Stack
- Express (TypeScript)
- Prisma ORM + SQLite (local dev)
- JWT auth
- Zod validation

## Quickstart

1. Copy env
```bash
cp .env.example .env
```
On Windows PowerShell:
```powershell
Copy-Item .env.example .env
```

2. Install deps
```bash
npm install
```

3. Prisma generate + migrate (creates `prisma/dev.db`)
```bash
npm run prisma:generate
npm run prisma:migrate
```

4. (Optional) Seed sample events
```bash
npm run seed
```

5. Start dev server
```bash
npm run dev
```

API base URL: `http://localhost:4000/api`

## Endpoints

### Auth
- POST `/api/auth/register` { name, email, password }
- POST `/api/auth/login` { email, password }
- POST `/api/auth/promote-admin` { email }  (demo helper)

Auth header: `Authorization: Bearer <token>`

### Events
- GET `/api/events` (public)
- GET `/api/events/:id` (public)
- POST `/api/events` (admin)
- PUT `/api/events/:id` (admin)
- DELETE `/api/events/:id` (admin)

Event body (create/update):
```json
{
  "title": "Hackathon X",
  "description": "...",
  "startDate": "2025-10-15T09:00:00.000Z",
  "endDate": "2025-10-16T18:00:00.000Z",
  "location": "Bangalore"
}
```

### Registration
- POST `/api/registrations` (auth)
```json
{
  "eventId": "<cuid>",
  "phone": "+91-9999999999",
  "college": "IISc",
  "teamName": "TeamAlpha" // optional; creates or joins if exists
}
```
- GET `/api/registrations/event/:eventId` (admin)

### Teams
- POST `/api/teams` (auth) { eventId, name }
- POST `/api/teams/join` (auth) { eventId, name }

## Scripts
- `npm run dev` – start dev server with ts-node-dev
- `npm run build && npm start` – build and run from `dist/`
- `npm run prisma:generate` – generate Prisma client
- `npm run prisma:migrate` – run dev migration
- `npm run prisma:studio` – open Prisma Studio
- `npm run seed` – seed sample events

## Notes
- Default DB is SQLite for easy local setup. Replace `provider`/`DATABASE_URL` in `prisma/schema.prisma` and `.env` for Postgres/MySQL in production.
- Keep `JWT_SECRET` strong in `.env`.
