# Deployment & scaling

- **Vercel**: import `DEVxTEJAS/AcademiX`, set `DATABASE_URL`, `SESSION_ENCRYPTION_KEY`, `APP_SESSION_SECRET`, optional Upstash, Supabase, Razorpay, PostHog, Sentry.
- **Branches**: `main` (production), `dev` (integration), `feature/*` (short-lived). Open PRs to `dev`, then `dev` → `main`.
- **Prisma**: use Supabase pooled URL for runtime; for heavy migrations consider `directUrl` (add back to `schema.prisma` if needed).
- **Redis TTLs** (see `src/lib/cache/ttl.ts`): attendance ~10m, marks ~30m, timetable ~3h, calendar ~24h — tune to stay within SRM rate limits.
- **R2 / bandwidth**: if Supabase Storage egress is costly, abstract storage in `lib/storage/` and migrate hot PDFs to Cloudflare R2.
