import Link from "next/link";
import { redirect } from "next/navigation";
import { getAppSession, loadDashboardData } from "@/server/auth/get-session";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import type { TimetableClass } from "@/lib/timetable";

export default async function TimetablePage() {
  const session = await getAppSession();
  if (!session) redirect("/login");
  const data = await loadDashboardData(session);
  const classes = (data.timetable as { class?: TimetableClass[] }).class ?? [];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-2xl font-bold">Timetable</h1>
        <Button asChild variant="outline">
          <Link href="/api/timetable/pdf" target="_blank">
            Download PDF
          </Link>
        </Button>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Today (snapshot)</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
          {classes.map((c, i) => (
            <div key={i} className={`flex justify-between border-b border-border py-2 ${c.courseType?.toLowerCase().includes("lab") ? "bg-violet-500/5" : ""}`}>
              <div>
                <p className="font-medium">{c.isClass ? c.courseTitle : "Break"}</p>
                <p className="text-muted-foreground">{c.time}</p>
              </div>
              {c.courseRoomNo ? <span className="font-mono text-xs text-muted-foreground">{c.courseRoomNo}</span> : null}
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
