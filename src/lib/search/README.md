# Search: Postgres FTS → Algolia (optional)

v1: implement search using Prisma `contains` / `startsWith` on `Resource.title`, `tags`, `subject`, and `faculty` for low volume.

v2: add generated `tsvector` column + GIN index via raw SQL migration when corpus grows.

v3 (paid): swap `lib/search/provider.ts` to Algolia for typo tolerance; keep the same `searchResources(query)` API.
