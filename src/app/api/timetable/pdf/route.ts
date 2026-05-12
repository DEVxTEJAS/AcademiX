import { NextResponse } from "next/server";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { getAppSession, loadDashboardData } from "@/server/auth/get-session";
import type { TimetableClass } from "@/lib/timetable";

export const runtime = "nodejs";

export async function GET() {
  const session = await getAppSession();
  if (!session) return new NextResponse("Unauthorized", { status: 401 });
  const data = await loadDashboardData(session);
  const classes = (data.timetable as { class?: TimetableClass[] }).class ?? [];

  const pdf = await PDFDocument.create();
  const page = pdf.addPage([595, 842]);
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  let y = 800;
  page.drawText("AcademiX — Timetable", { x: 40, y, size: 18, font, color: rgb(0.1, 0.1, 0.4) });
  y -= 30;
  for (const c of classes) {
    const line = `${c.isClass ? c.courseTitle : "Break"} — ${c.time} ${c.courseRoomNo ?? ""}`;
    page.drawText(line.slice(0, 90), { x: 40, y, size: 11, font, color: rgb(0, 0, 0) });
    y -= 16;
    if (y < 60) break;
  }
  const bytes = await pdf.save();
  return new NextResponse(Buffer.from(bytes), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": 'attachment; filename="timetable.pdf"',
    },
  });
}
