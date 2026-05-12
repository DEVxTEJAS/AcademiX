import { redirect } from "next/navigation";
import { getAppSession, loadDashboardData } from "@/server/auth/get-session";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

export default async function MarksPage() {
  const session = await getAppSession();
  if (!session) redirect("/login");
  const data = await loadDashboardData(session);
  const chartData =
    (data.marks as { course: string; marks: { exam: string; obtained: number; maxMark: number }[] }[]).flatMap((m) =>
      m.marks.map((x) => ({ course: m.course, exam: x.exam, pct: (x.obtained / x.maxMark) * 100 })),
    );

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Marks</h1>
      <div className="grid gap-3 md:grid-cols-2">
        {(data.marks as { course: string; marks: { exam: string; obtained: number; maxMark: number }[]; total: { obtained: number; maxMark: number } }[]).map(
          (m) => (
            <Card key={m.course}>
              <CardHeader>
                <CardTitle>{m.course}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-1 text-sm">
                {m.marks.map((x) => (
                  <div key={x.exam} className="flex justify-between">
                    <span>{x.exam}</span>
                    <span>
                      {x.obtained}/{x.maxMark}
                    </span>
                  </div>
                ))}
                <div className="flex justify-between border-t border-border pt-2 font-medium">
                  <span>Total</span>
                  <span>
                    {m.total.obtained}/{m.total.maxMark}
                  </span>
                </div>
              </CardContent>
            </Card>
          ),
        )}
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Trends</CardTitle>
        </CardHeader>
        <CardContent className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData}>
              <XAxis dataKey="exam" />
              <YAxis domain={[0, 100]} />
              <Tooltip />
              <Line type="monotone" dataKey="pct" stroke="#6366f1" dot />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
}
