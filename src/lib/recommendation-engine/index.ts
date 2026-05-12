import type { AttendanceRow } from "@/lib/attendance-engine";
import { rowPercent } from "@/lib/attendance-engine";

export type MarkSummary = { course: string; avgPct: number };

export function recommendFocus(
  marks: MarkSummary[],
  attendance: AttendanceRow[],
  goal = 75,
): string[] {
  const msgs: string[] = [];
  const worst = [...marks].sort((a, b) => a.avgPct - b.avgPct)[0];
  if (worst) msgs.push(`Focus on ${worst.course}: lowest relative performance.`);

  const lowAtt = attendance.filter((r) => rowPercent(r) < goal);
  if (lowAtt.length) msgs.push(`Protect internals in ${lowAtt[0].courseTitle}: attendance is below ${goal}%.`);

  const best = [...marks].sort((a, b) => b.avgPct - a.avgPct)[0];
  if (best) msgs.push(`${best.course} is comparatively strong — good candidate to push for A+.`);

  return msgs;
}
