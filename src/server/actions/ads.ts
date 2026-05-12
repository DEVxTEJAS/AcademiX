"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db/prisma";
import { isAdsEnabled } from "@/lib/env";
import { getAppSession } from "@/server/auth/get-session";

export async function unlockAdsForOneHourAction() {
  const session = await getAppSession();
  if (!session) redirect("/login");
  if (!isAdsEnabled() || session.premium) return;

  const unlockExpiry = new Date(Date.now() + 60 * 60 * 1000);
  await prisma.adUnlock.create({ data: { userId: session.userId, unlockExpiry } });
  revalidatePath("/dashboard");
}

export async function unlockAdsAndContinueAction() {
  await unlockAdsForOneHourAction();
  redirect("/dashboard");
}
