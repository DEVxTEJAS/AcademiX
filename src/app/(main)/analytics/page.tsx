"use client";

import { useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Scatter, ScatterChart, ResponsiveContainer, Tooltip, XAxis, YAxis, ZAxis } from "recharts";
import { attendanceMarksCorrelation, heatmapMatrix, type MarkRow } from "@/lib/analytics-engine";

const marks: MarkRow[] = [
  { course: "DBMS", exam: "CT1", obtained: 18, max: 20 },
  { course: "DBMS", exam: "CT2", obtained: 17, max: 20 },
  { course: "Physics", exam: "CT1", obtained: 12, max: 20 },
];

const att: Record<string, number> = { DBMS: 82, Physics: 68 };

export default function AnalyticsPage() {
  const corr = useMemo(() => attendanceMarksCorrelation(att, { DBMS: 90, Physics: 60 }), []);
  const heat = useMemo(() => heatmapMatrix(marks), []);

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Analytics</h1>
      <p className="text-xs text-muted-foreground">Correlation is descriptive only, not causal.</p>
      <Card>
        <CardHeader>
          <CardTitle>Attendance vs marks (demo)</CardTitle>
        </CardHeader>
        <CardContent className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <ScatterChart>
              <XAxis type="number" dataKey="att" name="Attendance %" />
              <YAxis type="number" dataKey="mark" name="Marks %" />
              <ZAxis range={[60, 60]} />
              <Tooltip cursor={{ strokeDasharray: "3 3" }} />
              <Scatter data={corr.filter((c) => Number.isFinite(c.att) && Number.isFinite(c.mark))} fill="#6366f1" />
            </ScatterChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Heatmap data</CardTitle>
        </CardHeader>
        <CardContent className="text-xs">
          <ul className="space-y-1">
            {heat.map((h) => (
              <li key={h.course + h.exam}>
                {h.course} / {h.exam}: {h.value.toFixed(0)}%
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
