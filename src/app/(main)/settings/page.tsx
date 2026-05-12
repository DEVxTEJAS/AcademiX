import { redirect } from "next/navigation";
import { prisma } from "@/lib/db/prisma";
import { getAppSession } from "@/server/auth/get-session";
import { SettingsForm } from "@/components/settings-form";

export default async function SettingsPage() {
  const session = await getAppSession();
  if (!session) redirect("/login");
  const prefs = await prisma.preferences.findUnique({ where: { userId: session.userId } });
  if (!prefs) redirect("/login");
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Settings</h1>
      <SettingsForm
        initial={{
          theme: prefs.theme,
          attendanceGoal: prefs.attendanceGoal,
          notifyAttendance: prefs.notifyAttendance,
          notifyMarks: prefs.notifyMarks,
          notifyReminders: prefs.notifyReminders,
        }}
      />
    </div>
  );
}
