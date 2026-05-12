export type TimetableClass = {
  slot: string;
  isClass: boolean;
  courseTitle?: string;
  courseCode?: string;
  courseType?: string;
  courseRoomNo?: string;
  time: string;
};

export function findOngoing(now: Date, dayClasses: TimetableClass[]): TimetableClass | null {
  const mins = now.getHours() * 60 + now.getMinutes();
  for (const c of dayClasses) {
    if (!c.isClass) continue;
    const range = parseTimeRange(c.time);
    if (!range) continue;
    if (mins >= range.start && mins < range.end) return c;
  }
  return null;
}

function parseTimeRange(s: string): { start: number; end: number } | null {
  const m = s.match(/(\d{1,2}):(\d{2})\s*(AM|PM)/gi);
  if (!m || m.length < 2) return null;
  const a = parseSingle(m[0]);
  const b = parseSingle(m[1]);
  if (a == null || b == null) return null;
  return { start: a, end: b };
}

function parseSingle(token: string): number | null {
  const m = token.match(/(\d{1,2}):(\d{2})\s*(AM|PM)/i);
  if (!m) return null;
  let h = parseInt(m[1], 10);
  const mm = parseInt(m[2], 10);
  const ap = m[3].toUpperCase();
  if (ap === "PM" && h !== 12) h += 12;
  if (ap === "AM" && h === 12) h = 0;
  return h * 60 + mm;
}

export function nextFreeGap(dayClasses: TimetableClass[]): string | null {
  const ranges = dayClasses
    .filter((c) => c.isClass)
    .map((c) => parseTimeRange(c.time))
    .filter(Boolean) as { start: number; end: number }[];
  ranges.sort((a, b) => a.start - b.start);
  for (let i = 1; i < ranges.length; i++) {
    const gap = ranges[i].start - ranges[i - 1].end;
    if (gap >= 30) {
      return `${formatMins(ranges[i - 1].end)} - ${formatMins(ranges[i].start)}`;
    }
  }
  return null;
}

function formatMins(m: number) {
  const h = Math.floor(m / 60);
  const mm = m % 60;
  const ap = h >= 12 ? "PM" : "AM";
  const hh = ((h + 11) % 12) + 1;
  return `${hh}:${mm.toString().padStart(2, "0")} ${ap}`;
}
