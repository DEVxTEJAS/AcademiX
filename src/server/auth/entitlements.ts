import { prisma } from "@/lib/db/prisma";
import { isAdsEnabled, isFreeOnly } from "@/lib/env";

export type Entitlements = {
  premium: boolean;
  adUnlockedUntil: Date | null;
  showAds: boolean;
};

export async function getEntitlementsForUser(userId: string, userPremium: boolean): Promise<Entitlements> {
  if (isFreeOnly()) return { premium: true, adUnlockedUntil: null, showAds: false };

  const now = new Date();

  const [subscription, adUnlock] = await Promise.all([
    prisma.subscription.findFirst({
      where: { userId, expiry: { gt: now } },
      orderBy: { expiry: "desc" },
    }),
    prisma.adUnlock.findFirst({
      where: { userId, unlockExpiry: { gt: now } },
      orderBy: { unlockExpiry: "desc" },
    }),
  ]);

  const premium = userPremium || !!subscription;
  const adUnlockedUntil = adUnlock?.unlockExpiry ?? null;
  const showAds = isAdsEnabled() && !premium && !adUnlockedUntil;

  return { premium, adUnlockedUntil, showAds };
}

export async function getEntitlements(userId: string): Promise<Entitlements> {
  const user = await prisma.user.findUnique({ where: { id: userId }, select: { premium: true } });
  return getEntitlementsForUser(userId, user?.premium ?? false);
}

