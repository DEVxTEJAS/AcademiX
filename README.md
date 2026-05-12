# AcademiX

SRM student **academic operating system** — attendance intelligence, marks, timetable (PDF export), calendar, GPA / CGPA tools, resources with moderation, CV/ATS checker, and optional ads / Razorpay (disabled in `FREE_ONLY` mode).

## Quick start

```bash
cd AcademiX
cp .env.example .env.local
# Start Postgres (optional local):
docker compose up -d
npm install
npx prisma db push
npm run dev
```

- **Demo login** (when `srm-academia-api` is not installed): `RA2111003010001` / `demo`
- **Production**: set `DATABASE_URL`, `SESSION_ENCRYPTION_KEY` (16+ chars), `APP_SESSION_SECRET` (16+ chars), and install `srm-academia-api` for real Academia auth.

## Git remote

Canonical repo: `https://github.com/DEVxTEJAS/AcademiX.git`

```bash
git remote add origin https://github.com/DEVxTEJAS/AcademiX.git
git fetch origin
git checkout -b dev
# feature branches: git checkout -b feature/foo
```

## Deploy (Vercel)

Connect the GitHub repo, set the same env vars as `.env.example`, run `npx prisma migrate deploy` (or `db push` for early prototypes). See [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md).

## Scripts

| Script        | Purpose              |
| ------------- | -------------------- |
| `npm run dev` | Next dev (Turbopack) |
| `npm run build` / `start` | Production |
| `npm test`    | Vitest (`grade-engine`) |
| `npm run db:push` | Prisma schema to DB |

## License

Private / your choice — add a `LICENSE` when ready.
