import { Redis } from "@upstash/redis";
import { getEnv } from "@/lib/env";
import { CACHE_TTL } from "@/lib/cache/ttl";

function client() {
  const e = getEnv();
  if (!e.UPSTASH_REDIS_REST_URL || !e.UPSTASH_REDIS_REST_TOKEN) return null;
  return new Redis({ url: e.UPSTASH_REDIS_REST_URL, token: e.UPSTASH_REDIS_REST_TOKEN });
}

export async function cacheGet<T>(key: string): Promise<T | null> {
  const r = client();
  if (!r) return null;
  return (await r.get(key)) as T | null;
}

export async function cacheSet(key: string, value: unknown, ttlSec: number) {
  const r = client();
  if (!r) return;
  await r.set(key, value, { ex: ttlSec });
}

export { CACHE_TTL };
