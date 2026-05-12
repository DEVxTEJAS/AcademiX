import Link from "next/link";
import { redirect } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { getAppSession, loadDashboardData } from "@/server/auth/get-session";
import { overallPercent, semesterEndMax, type AttendanceRow } from "@/lib/attendance-engine";
import { findOngoing, nextFreeGap, type TimetableClass } from "@/lib/timetable";
import { isAdsEnabled } from "@/lib/env";
import { unlockAdsForOneHourAction } from "@/server/actions/ads";

function mapAttendance(raw: typeof import("@/lib/srm").fixtureAttendance): AttendanceRow[] {
  return raw.map((r) => ({
    courseCode: r.courseCode,
    courseTitle: r.courseTitle,
    conducted: r.courseConducted,
    absent: r.courseAbsent,
  }));
}

export default async function DashboardPage() {
  const session = await getAppSession();
  if (!session) redirect("/login");
  const data = await loadDashboardData(session);
  const rows = mapAttendance(data.attendance as never);
  const att = overallPercent(rows);
  const future: Record<string, number> = {};
  rows.forEach((r) => {
    future[r.courseCode] = 6;
  });
  const semEnd = semesterEndMax(rows, future);
  const classes = (data.timetable as { class?: TimetableClass[] }).class ?? [];
  const ongoing = findOngoing(new Date(), classes);
  const nextClass = classes.find((c) => c.isClass) ?? null;
  const free = nextFreeGap(classes);

  const low = rows.filter((r) => ((r.conducted - r.absent) / r.conducted) * 100 < 75);
  const showAds = isAdsEnabled() && !session.premium && !session.adUnlockedUntil;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <p className="text-sm text-muted-foreground">What matters today</p>
      </div>
      {showAds ? (
        <Card>
          <CardContent className="flex flex-col gap-2 p-3 text-sm">
            <div className="text-muted-foreground">Ad slot</div>
            <div className="flex flex-wrap gap-2">
              <form action={unlockAdsForOneHourAction}>
                <Button type="submit" size="sm" variant="secondary">
                  Remove ads for 1 hour
                </Button>
              </form>
              <Button asChild size="sm" variant="outline">
                <Link href="/premium">Go premium</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : null}
      {isAdsEnabled() && !session.premium && session.adUnlockedUntil ? (
        <Card>
          <CardContent className="p-3 text-sm text-muted-foreground">
            Ads removed until {session.adUnlockedUntil.toLocaleString()}
          </CardContent>
        </Card>
      ) : null}
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Link href="/attendance-tools">
          <Card className="h-full transition hover:shadow-md">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Current attendance</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-semibold">{att.toFixed(1)}%</p>
            </CardContent>
          </Card>
        </Link>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Semester end (max if perfect)</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-semibold">{semEnd.toFixed(1)}%</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Next class</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="font-medium">{nextClass?.courseTitle ?? "—"}</p>
            <p className="text-sm text-muted-foreground">{nextClass?.courseRoomNo ?? ""}</p>
            <p className="text-sm text-muted-foreground">{nextClass?.time ?? ""}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Profile</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm">{data.userInfo.name}</p>
            <p className="text-xs text-muted-foreground">{data.userInfo.department}</p>
          </CardContent>
        </Card>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Today</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
          {ongoing ? (
            <p>
              <span className="font-medium text-primary">Ongoing:</span> {ongoing.courseTitle} — ends later today
            </p>
          ) : (
            <p className="text-muted-foreground">No ongoing class detected for this timetable snapshot.</p>
          )}
          {free ? (
            <p>
              <span className="font-medium">Next free slot:</span> {free}
            </p>
          ) : null}
        </CardContent>
      </Card>
      <div className="grid gap-3 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Attendance warnings</CardTitle>
          </CardHeader>
          <CardContent className="space-y-1 text-sm">
            {low.length === 0 ? <p className="text-muted-foreground">No subjects below 75% in this snapshot.</p> : null}
            {low.map((r) => (
              <p key={r.courseCode} className="text-destructive">
                {r.courseTitle} below 75%
              </p>
            ))}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Recent marks</CardTitle>
          </CardHeader>
          <CardContent className="space-y-1 text-sm">
            {(data.marks as { course: string; marks: { exam: string; obtained: number; maxMark: number }[] }[]).map((m) => (
              <div key={m.course}>
                {m.marks.slice(-1).map((x) => (
                  <p key={x.exam}>
                    {m.course} {x.exam}: {x.obtained}/{x.maxMark}
                  </p>
                ))}
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
      <div className="flex flex-wrap gap-2">
        <Button asChild>
          <Link href="/attendance-tools">Open OD/ML tools</Link>
        </Button>
        <Button asChild variant="secondary">
          <Link href="/academic-tools">Open GPA tools</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/timetable">View timetable</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="https://thehelpers.tech/" target="_blank" rel="noopener noreferrer">
            View PYQs (Helper)
          </Link>
        </Button>
      </div>
    </div>
  );
}
