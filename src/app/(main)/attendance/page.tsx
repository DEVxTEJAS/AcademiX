import { redirect } from "next/navigation";
import { getAppSession, loadDashboardData } from "@/server/auth/get-session";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { overallPercent, rowPercent, safeBunks, colorBand, semesterEndMax, type AttendanceRow } from "@/lib/attendance-engine";

function map(raw: { courseCode: string; courseTitle: string; courseConducted: number; courseAbsent: number }[]): AttendanceRow[] {
  return raw.map((r) => ({
    courseCode: r.courseCode,
    courseTitle: r.courseTitle,
    conducted: r.courseConducted,
    absent: r.courseAbsent,
  }));
}

export default async function AttendancePage() {
  const session = await getAppSession();
  if (!session) redirect("/login");
  const data = await loadDashboardData(session);
  const rows = map(data.attendance as never);
  const goal = 75;
  const future: Record<string, number> = {};
  rows.forEach((r) => (future[r.courseCode] = 6));
  const sem = semesterEndMax(rows, future);

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Attendance</h1>
      <div className="grid gap-3 sm:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Current</CardTitle>
          </CardHeader>
          <CardContent className="text-2xl font-semibold">{overallPercent(rows).toFixed(1)}%</CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Semester end (max)</CardTitle>
          </CardHeader>
          <CardContent className="text-2xl font-semibold">{sem.toFixed(1)}%</CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Safe bunks (total)</CardTitle>
          </CardHeader>
          <CardContent className="text-2xl font-semibold">{rows.reduce((a, r) => a + safeBunks(r, goal), 0)}</CardContent>
        </Card>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Subjects</CardTitle>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-muted-foreground">
                <th className="p-2">Subject</th>
                <th className="p-2">Current</th>
                <th className="p-2">Safe bunks</th>
                <th className="p-2">Sem end</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => {
                const p = rowPercent(r);
                const band = colorBand(p, goal);
                const color = band === "green" ? "text-emerald-600" : band === "yellow" ? "text-amber-600" : "text-red-600";
                return (
                  <tr key={r.courseCode} className="border-t border-border">
                    <td className="p-2 font-medium">{r.courseTitle}</td>
                    <td className={`p-2 ${color}`}>{p.toFixed(1)}%</td>
                    <td className="p-2">{safeBunks(r, goal)}</td>
                    <td className="p-2">{sem.toFixed(1)}%</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}
