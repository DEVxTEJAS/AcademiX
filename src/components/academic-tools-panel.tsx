"use client";

import { useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  finalScore,
  letterGrade,
  gradeReachable,
  minSemesterForTarget,
  predictCgpa,
  requiredSemesterGpaForTargetCgpa,
  type Letter,
} from "@/lib/grade-engine";
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis } from "recharts";

const LETTERS: Letter[] = ["O", "A+", "A", "B+", "B"];

export function AcademicToolsPanel() {
  const [internal, setInternal] = useState(42);
  const [semester, setSemester] = useState(58);
  const [target, setTarget] = useState<Letter>("A+");
  const [cgpaCur, setCgpaCur] = useState(8.1);
  const [doneCred, setDoneCred] = useState(90);
  const [semCred, setSemCred] = useState(24);
  const [targetCgpa, setTargetCgpa] = useState(9.0);
  const [grades, setGrades] = useState<Record<string, Letter>>({
    DBMS: "A+",
    Physics: "A",
    Maths: "B+",
  });

  const final = finalScore(internal, semester);
  const grade = letterGrade(final);
  const semNeed = minSemesterForTarget(internal, target);
  const ladder = useMemo(
    () =>
      LETTERS.map((L) => ({
        letter: L,
        ok: gradeReachable(internal, semester, L),
      })),
    [internal, semester],
  );

  const semGpa =
    Object.values(grades).reduce((a, L) => a + ({ O: 10, "A+": 9, A: 8, "B+": 7, B: 6, C: 5, F: 0 }[L] ?? 0), 0) /
    Math.max(1, Object.keys(grades).length);

  const predCgpa = predictCgpa(cgpaCur, doneCred, semCred, semGpa);
  const needSemGpa = requiredSemesterGpaForTargetCgpa(targetCgpa, cgpaCur, doneCred, semCred);

  const barData = ladder.map((x) => ({ name: x.letter, v: x.ok ? 1 : 0 }));

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <div className="space-y-4">
        <Card>
          <CardHeader>
            <CardTitle>Grade predictor</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <label className="flex flex-col gap-1">
              Internal /60: {internal}
              <input type="range" min={0} max={60} value={internal} onChange={(e) => setInternal(Number(e.target.value))} className="w-full" />
            </label>
            <label className="flex flex-col gap-1">
              Semester /75: {semester}
              <input type="range" min={0} max={75} value={semester} onChange={(e) => setSemester(Number(e.target.value))} className="w-full" />
            </label>
            <div className="rounded-md bg-muted p-3 text-xs leading-relaxed">
              <div>Final: {final.toFixed(2)}/100</div>
              <div>Predicted grade: {grade}</div>
            </div>
            <div className="space-y-1">
              <p className="font-medium">Target grade</p>
              <div className="flex flex-wrap gap-2">
                {LETTERS.map((L) => (
                  <button
                    key={L}
                    type="button"
                    className={`rounded-md border px-2 py-1 ${target === L ? "border-primary bg-primary/10" : "border-border"}`}
                    onClick={() => setTarget(L)}
                  >
                    {L}
                  </button>
                ))}
              </div>
              {semNeed != null && gradeReachable(internal, semester, target) ? (
                <p className="text-xs text-muted-foreground">Rough semester floor for {target}: ~{semNeed.toFixed(1)}/75 (illustrative inverse).</p>
              ) : null}
              {!gradeReachable(internal, semester, target) ? (
                <p className="text-xs text-destructive">{target} is not reachable with current sliders.</p>
              ) : null}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>CGPA sandbox</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <label className="flex justify-between">
              Current CGPA
              <input className="w-24 rounded border px-1" value={cgpaCur} onChange={(e) => setCgpaCur(Number(e.target.value))} />
            </label>
            <label className="flex justify-between">
              Done credits
              <input className="w-24 rounded border px-1" value={doneCred} onChange={(e) => setDoneCred(Number(e.target.value))} />
            </label>
            <label className="flex justify-between">
              Sem credits
              <input className="w-24 rounded border px-1" value={semCred} onChange={(e) => setSemCred(Number(e.target.value))} />
            </label>
            <label className="flex justify-between">
              Target CGPA
              <input className="w-24 rounded border px-1" value={targetCgpa} onChange={(e) => setTargetCgpa(Number(e.target.value))} />
            </label>
            <p>Predicted CGPA: {predCgpa.toFixed(2)}</p>
            <p>Required semester GPA (10-pt): {needSemGpa != null ? needSemGpa.toFixed(2) : "—"}</p>
            <div className="space-y-1">
              {Object.keys(grades).map((k) => (
                <label key={k} className="flex justify-between gap-2">
                  {k}
                  <select
                    className="rounded border px-1"
                    value={grades[k]}
                    onChange={(e) => setGrades((g) => ({ ...g, [k]: e.target.value as Letter }))}
                  >
                    {LETTERS.map((L) => (
                      <option key={L}>
                        {L}
                      </option>
                    ))}
                  </select>
                </label>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
      <div className="space-y-4">
        <Card>
          <CardHeader>
            <CardTitle>Feasibility ladder</CardTitle>
          </CardHeader>
          <CardContent className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barData}>
                <XAxis dataKey="name" />
                <YAxis hide domain={[0, 1]} />
                <Bar dataKey="v" fill="#6366f1" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
