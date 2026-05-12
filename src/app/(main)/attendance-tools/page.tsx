import { redirect } from "next/navigation";
import { getAppSession, loadDashboardData } from "@/server/auth/get-session";
import { AttendanceIntelligence } from "@/components/attendance-intelligence";
import type { AttendanceRow } from "@/lib/attendance-engine";

function map(raw: { courseCode: string; courseTitle: string; courseConducted: number; courseAbsent: number }[]): AttendanceRow[] {
  return raw.map((r) => ({
    courseCode: r.courseCode,
    courseTitle: r.courseTitle,
    conducted: r.courseConducted,
    absent: r.courseAbsent,
  }));
}

export default async function AttendanceToolsPage() {
  const session = await getAppSession();
  if (!session) redirect("/login");
  const data = await loadDashboardData(session);
  const rows = map(data.attendance as never);
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Attendance intelligence</h1>
      <p className="text-sm text-muted-foreground">Live recalculation — adjust controls instantly.</p>
      <AttendanceIntelligence initialRows={rows} />
    </div>
  );
}
