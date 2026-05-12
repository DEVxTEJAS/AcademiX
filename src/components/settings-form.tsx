"use client";

import { useActionState, useEffect } from "react";
import { useTheme } from "next-themes";
import { updatePreferences } from "@/server/actions/preferences";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function SettingsForm({
  initial,
}: {
  initial: { theme: string; attendanceGoal: number; notifyAttendance: boolean; notifyMarks: boolean; notifyReminders: boolean };
}) {
  const { setTheme } = useTheme();
  const [state, action, pending] = useActionState(updatePreferences, null as { error?: string; ok?: boolean } | null);

  useEffect(() => {
    setTheme(initial.theme);
  }, [initial.theme, setTheme]);

  return (
    <form action={action} className="max-w-md space-y-4 text-sm">
      {state?.error ? <p className="text-destructive">{state.error}</p> : null}
      {state?.ok ? <p className="text-emerald-600">Saved.</p> : null}
      <div className="space-y-2">
        <p className="font-medium">Theme</p>
        <select
          name="theme"
          defaultValue={initial.theme}
          className="h-10 w-full rounded-md border border-border bg-background px-3"
          onChange={(e) => setTheme(e.target.value)}
        >
          <option value="system">System</option>
          <option value="light">Light</option>
          <option value="dark">Dark</option>
        </select>
      </div>
      <label className="flex flex-col gap-1">
        Target attendance %
        <Input name="attendanceGoal" type="number" defaultValue={initial.attendanceGoal} min={50} max={100} />
      </label>
      <label className="flex items-center gap-2">
        <input type="checkbox" name="notifyAttendance" defaultChecked={initial.notifyAttendance} />
        Attendance alerts
      </label>
      <label className="flex items-center gap-2">
        <input type="checkbox" name="notifyMarks" defaultChecked={initial.notifyMarks} />
        Marks alerts
      </label>
      <label className="flex items-center gap-2">
        <input type="checkbox" name="notifyReminders" defaultChecked={initial.notifyReminders} />
        Reminders
      </label>
      <Button type="submit" disabled={pending}>
        Save
      </Button>
    </form>
  );
}
