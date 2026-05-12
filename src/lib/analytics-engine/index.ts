export type MarkRow = { course: string; exam: string; obtained: number; max: number };

export function ctTrend(rows: MarkRow[], course: string): { x: string; y: number }[] {
  return rows
    .filter((r) => r.course === course && r.exam.toLowerCase().includes("ct"))
    .map((r) => ({ x: r.exam, y: (r.obtained / r.max) * 100 }));
}

export function subjectAveragePct(rows: MarkRow[]): Record<string, number> {
  const acc: Record<string, { s: number; n: number }> = {};
  for (const r of rows) {
    if (!acc[r.course]) acc[r.course] = { s: 0, n: 0 };
    acc[r.course].s += (r.obtained / r.max) * 100;
    acc[r.course].n += 1;
  }
  const out: Record<string, number> = {};
  for (const k of Object.keys(acc)) out[k] = acc[k].s / acc[k].n;
  return out;
}

export function attendanceMarksCorrelation(
  attendancePct: Record<string, number>,
  marksPct: Record<string, number>,
): { subject: string; att: number; mark: number }[] {
  const subjects = new Set([...Object.keys(attendancePct), ...Object.keys(marksPct)]);
  return [...subjects].map((subject) => ({
    subject,
    att: attendancePct[subject] ?? NaN,
    mark: marksPct[subject] ?? NaN,
  }));
}

export function heatmapMatrix(
  rows: MarkRow[],
): { course: string; exam: string; value: number }[] {
  return rows.map((r) => ({
    course: r.course,
    exam: r.exam,
    value: (r.obtained / r.max) * 100,
  }));
}
