import { redirect } from "next/navigation";
import { getAppSession, loadDashboardData } from "@/server/auth/get-session";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default async function CalendarPage() {
  const session = await getAppSession();
  if (!session) redirect("/login");
  const data = await loadDashboardData(session);
  const cal = data.calendar as { month: string; days: { date: string; day: string; event: string }[] }[];

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Calendar</h1>
      {cal.map((m) => (
        <Card key={m.month}>
          <CardHeader>
            <CardTitle>{m.month}</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-2 text-sm sm:grid-cols-2">
            {m.days.map((d) => (
              <div key={d.date + d.event} className="rounded-md border border-border p-2">
                <p className="font-medium">
                  {d.day} {d.date}
                </p>
                <p className="text-muted-foreground">{d.event}</p>
              </div>
            ))}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
