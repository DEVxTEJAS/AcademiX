"use client";

import { useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { overallPercent, applyOdMl, safeBunks, semesterEndMax, type AttendanceRow } from "@/lib/attendance-engine";

type Props = { initialRows: AttendanceRow[] };

export function AttendanceIntelligence({ initialRows }: Props) {
  const [leave, setLeave] = useState<"OD" | "ML">("OD");
  const [fullDay, setFullDay] = useState(true);
  const [extraPerSubject, setExtraPerSubject] = useState<Record<string, number>>({});

  const rowsAfter = useMemo(() => {
    const selections = initialRows.map((r) => ({
      courseKey: r.courseCode,
      sessions: fullDay ? (extraPerSubject[r.courseCode] ?? 1) : extraPerSubject[r.courseCode] ?? 0,
    }));
    return applyOdMl(initialRows, selections, 75).rows;
  }, [initialRows, fullDay, extraPerSubject]);

  const current = overallPercent(initialRows);
  const after = overallPercent(rowsAfter);
  const future: Record<string, number> = {};
  initialRows.forEach((r) => (future[r.courseCode] = 6));
  const sem = semesterEndMax(rowsAfter, future);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-4 text-sm">
        <label className="flex items-center gap-2">
          <input type="radio" checked={leave === "OD"} onChange={() => setLeave("OD")} />
          OD
        </label>
        <label className="flex items-center gap-2">
          <input type="radio" checked={leave === "ML"} onChange={() => setLeave("ML")} />
          ML
        </label>
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={fullDay} onChange={(e) => setFullDay(e.target.checked)} />
          Count all classes (per subject bump)
        </label>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Current</CardTitle>
          </CardHeader>
          <CardContent className="text-2xl font-semibold">{current.toFixed(1)}%</CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">After {leave}</CardTitle>
          </CardHeader>
          <CardContent className="text-2xl font-semibold">{after.toFixed(1)}%</CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Semester end</CardTitle>
          </CardHeader>
          <CardContent className="text-2xl font-semibold">{sem.toFixed(1)}%</CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Safe bunks</CardTitle>
          </CardHeader>
          <CardContent className="text-2xl font-semibold">
            {rowsAfter.reduce((a, r) => a + safeBunks(r), 0)}
          </CardContent>
        </Card>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Partial sessions (numeric bump per subject)</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-2">
          {initialRows.map((r) => (
            <label key={r.courseCode} className="flex flex-col gap-1 text-sm">
              <span>{r.courseTitle}</span>
              <Input
                type="number"
                min={0}
                value={extraPerSubject[r.courseCode] ?? 0}
                onChange={(e) =>
                  setExtraPerSubject((m) => ({
                    ...m,
                    [r.courseCode]: Number(e.target.value),
                  }))
                }
              />
            </label>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
