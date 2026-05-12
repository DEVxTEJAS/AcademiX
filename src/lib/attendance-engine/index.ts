export type AttendanceRow = {
  courseCode: string;
  courseTitle: string;
  conducted: number;
  absent: number;
};

export function parsePercent(s: string): number {
  const n = parseFloat(s.replace("%", "").trim());
  return Number.isFinite(n) ? n : 0;
}

export function rowPercent(row: AttendanceRow): number {
  if (row.conducted <= 0) return 0;
  return ((row.conducted - row.absent) / row.conducted) * 100;
}

export function overallPercent(rows: AttendanceRow[]): number {
  const t = rows.reduce(
    (a, r) => ({ c: a.c + r.conducted, p: a.p + (r.conducted - r.absent) }),
    { c: 0, p: 0 },
  );
  if (t.c <= 0) return 0;
  return (t.p / t.c) * 100;
}

export function semesterEndMax(
  rows: AttendanceRow[],
  futureClassesPerSubject: Record<string, number>,
): number {
  const adjusted = rows.map((r) => {
    const add = futureClassesPerSubject[r.courseCode] ?? futureClassesPerSubject[r.courseTitle] ?? 0;
    const newConducted = r.conducted + add;
    const newPresent = r.conducted - r.absent + add;
    return newConducted <= 0 ? 0 : (newPresent / newConducted) * 100;
  });
  if (!adjusted.length) return 0;
  return adjusted.reduce((a, b) => a + b, 0) / adjusted.length;
}

export type OdMlSelection = { courseKey: string; sessions: number };

export function applyOdMl(
  rows: AttendanceRow[],
  selections: OdMlSelection[],
  goalPercent = 75,
): { rows: AttendanceRow[]; overall: number } {
  const map = new Map(selections.map((s) => [s.courseKey, s.sessions]));
  const next = rows.map((r) => {
    const key = r.courseCode || r.courseTitle;
    const miss = map.get(key) ?? 0;
    if (miss <= 0) return { ...r };
    return { ...r, absent: r.absent + miss, conducted: r.conducted + miss };
  });
  return { rows: next, overall: overallPercent(next) };
}

export function safeBunks(row: AttendanceRow, goal = 75): number {
  let k = 0;
  const sim = { ...row };
  while (true) {
    sim.absent += 1;
    sim.conducted += 1;
    if (rowPercent(sim) < goal - 1e-6) break;
    k += 1;
  }
  return k;
}

export function colorBand(p: number, goal = 75): "green" | "yellow" | "red" {
  if (p >= Math.max(goal, 75)) return "green";
  if (p >= 70) return "yellow";
  return "red";
}

export function missNextClassWarning(row: AttendanceRow, goal = 75): boolean {
  const sim = { ...row, absent: row.absent + 1, conducted: row.conducted + 1 };
  return rowPercent(sim) < goal - 1e-6 && rowPercent({ ...row }) >= goal - 1e-6;
}

export function criticalCannotReachGoal(row: AttendanceRow, goal = 75, maxFutureAdds = 40): boolean {
  const sim = { ...row, conducted: row.conducted + maxFutureAdds, absent: row.absent };
  const best = rowPercent(sim);
  return best < goal - 1e-6;
}
