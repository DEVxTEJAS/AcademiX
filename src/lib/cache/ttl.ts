/** TTL seconds for SRM-backed caches (Upstash). */
export const CACHE_TTL = {
  attendance: 10 * 60,
  marks: 30 * 60,
  timetable: 3 * 60 * 60,
  calendar: 24 * 60 * 60,
} as const;
