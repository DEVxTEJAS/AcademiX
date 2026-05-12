"use server";

import { z } from "zod";
import { prisma } from "@/lib/db/prisma";
import { revalidatePath } from "next/cache";
import { getAppSession } from "@/server/auth/get-session";

const schema = z.object({
  theme: z.enum(["system", "light", "dark"]),
  attendanceGoal: z.coerce.number().min(50).max(100),
  notifyAttendance: z.coerce.boolean(),
  notifyMarks: z.coerce.boolean(),
  notifyReminders: z.coerce.boolean(),
});

export async function updatePreferences(_: unknown, formData: FormData) {
  const session = await getAppSession();
  if (!session) return { error: "Unauthorized" };
  const parsed = schema.safeParse({
    theme: formData.get("theme"),
    attendanceGoal: formData.get("attendanceGoal"),
    notifyAttendance: formData.get("notifyAttendance") === "on",
    notifyMarks: formData.get("notifyMarks") === "on",
    notifyReminders: formData.get("notifyReminders") === "on",
  });
  if (!parsed.success) return { error: "Invalid" };
  await prisma.preferences.update({
    where: { userId: session.userId },
    data: parsed.data,
  });
  revalidatePath("/settings");
  return { ok: true };
}
