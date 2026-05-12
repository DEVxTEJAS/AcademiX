"use server";

import { z } from "zod";
import { prisma } from "@/lib/db/prisma";
import { encryptAcademiaCookies } from "@/lib/crypto/academia-cookies";
import { signSessionToken, verifySessionToken } from "@/lib/auth/session-token";
import { getEnv, isAdsEnabled, isFreeOnly, isPaymentsEnabled } from "@/lib/env";
import { loadSrm, fixtureUser } from "@/lib/srm";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { Redis } from "@upstash/redis";
import { Ratelimit } from "@upstash/ratelimit";
import { getEntitlementsForUser } from "@/server/auth/entitlements";

const loginSchema = z.object({
  regNumber: z.string().min(6).max(20),
  password: z.string().min(1).max(128),
  rememberMe: z.boolean().optional(),
});

async function rateLimitLogin(reg: string): Promise<boolean> {
  const env = getEnv();
  if (!env.UPSTASH_REDIS_REST_URL || !env.UPSTASH_REDIS_REST_TOKEN) return true;
  const redis = new Redis({ url: env.UPSTASH_REDIS_REST_URL, token: env.UPSTASH_REDIS_REST_TOKEN });
  const rl = new Ratelimit({ redis, limiter: Ratelimit.slidingWindow(10, "1 m") });
  const { success } = await rl.limit(`login:${reg}`);
  return success;
}

export async function loginAction(_prev: { error?: string } | null, formData: FormData) {
  const parsed = loginSchema.safeParse({
    regNumber: formData.get("regNumber"),
    password: formData.get("password"),
    rememberMe: formData.get("rememberMe") === "on",
  });
  if (!parsed.success) return { error: "Invalid input" };

  const { regNumber, password, rememberMe } = parsed.data;
  const okRl = await rateLimitLogin(regNumber);
  if (!okRl) return { error: "Too many attempts. Try again shortly." };

  const env = getEnv();
  if (!env.SESSION_ENCRYPTION_KEY || !env.APP_SESSION_SECRET) {
    return { error: "Server missing SESSION_ENCRYPTION_KEY or APP_SESSION_SECRET" };
  }

  const srm = await loadSrm();
  let cookieStr: string | null = null;
  let name: string | undefined;

  if (srm) {
    const u = await srm.verifyUser(regNumber);
    if (u.error || !u.data?.lookup) return { error: u.errorReason?.toString?.() ?? "User lookup failed" };
    const p = await srm.verifyPassword({
      digest: u.data.lookup.digest,
      identifier: u.data.lookup.identifier,
      password,
    });
    if (p.data?.captcha?.required) return { error: "Captcha required by Academia. Complete it on the official portal, then retry." };
    if (!p.isAuthenticated || !p.data?.cookies) return { error: p.data?.message ?? "Invalid credentials" };
    cookieStr = p.data.cookies;
  } else {
    if (regNumber === fixtureUser.regNumber && password === "demo") {
      cookieStr = "fixture-cookies";
      name = fixtureUser.name;
    } else {
      return { error: "SRM package unavailable. Install srm-academia-api or use demo RA2111003010001 / demo" };
    }
  }

  const encrypted = encryptAcademiaCookies(cookieStr, env.SESSION_ENCRYPTION_KEY!);
  const ttlDays = rememberMe ? 14 : 2;
  const expiresAt = new Date(Date.now() + ttlDays * 24 * 60 * 60 * 1000);

  const user = await prisma.user.upsert({
    where: { regNumber },
    create: { regNumber, name, premium: isFreeOnly() },
    update: { name: name ?? undefined },
  });

  const ent = await getEntitlementsForUser(user.id, user.premium);

  await prisma.preferences.upsert({
    where: { userId: user.id },
    create: { userId: user.id },
    update: {},
  });

  const session = await prisma.session.create({
    data: {
      userId: user.id,
      encryptedCookies: encrypted,
      expiresAt,
      rememberMe: !!rememberMe,
      keepMeLoggedIn: false,
    },
  });

  const token = await signSessionToken({ sid: session.id, uid: user.id }, env.APP_SESSION_SECRET!);
  (await cookies()).set("ax_session", token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: expiresAt,
  });

  if (!ent.premium && (isAdsEnabled() || isPaymentsEnabled())) redirect("/unlock");
  redirect("/dashboard");
}

export async function logoutAction() {
  const env = getEnv();
  const secret = env.APP_SESSION_SECRET ?? (process.env.NODE_ENV === "development" ? "dev-insecure-secret-change-me" : "");
  const token = (await cookies()).get("ax_session")?.value;
  if (token && secret) {
    const p = await verifySessionToken(token, secret);
    if (p?.sid) await prisma.session.deleteMany({ where: { id: p.sid } });
  }
  (await cookies()).delete("ax_session");
  redirect("/login");
}
