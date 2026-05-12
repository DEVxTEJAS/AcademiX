import { cookies } from "next/headers";
import { prisma } from "@/lib/db/prisma";
import { verifySessionToken } from "@/lib/auth/session-token";
import { decryptAcademiaCookies } from "@/lib/crypto/academia-cookies";
import { getEnv } from "@/lib/env";
import { loadSrm, fixtureAttendance, fixtureCalendar, fixtureMarks, fixtureTimetable, fixtureUser } from "@/lib/srm";
import { getEntitlementsForUser } from "@/server/auth/entitlements";

export type AppSession = {
  userId: string;
  regNumber: string;
  name: string | null;
  premium: boolean;
  adUnlockedUntil: Date | null;
  academiaCookies: string;
};

export async function getAppSession(): Promise<AppSession | null> {
  const env = getEnv();
  const secret = env.APP_SESSION_SECRET ?? (process.env.NODE_ENV === "development" ? "dev-insecure-secret-change-me" : "");
  if (!secret || !env.SESSION_ENCRYPTION_KEY) return null;
  const token = (await cookies()).get("ax_session")?.value;
  if (!token) return null;
  const payload = await verifySessionToken(token, secret);
  if (!payload) return null;
  const session = await prisma.session.findUnique({ where: { id: payload.sid }, include: { user: true } });
  if (!session || session.expiresAt < new Date()) return null;
  const academiaCookies = decryptAcademiaCookies(session.encryptedCookies, env.SESSION_ENCRYPTION_KEY);
  const ent = await getEntitlementsForUser(session.user.id, session.user.premium);
  return {
    userId: session.user.id,
    regNumber: session.user.regNumber,
    name: session.user.name,
    premium: ent.premium,
    adUnlockedUntil: ent.adUnlockedUntil,
    academiaCookies,
  };
}

export async function loadDashboardData(session: AppSession) {
  const srm = await loadSrm();
  if (!srm || session.academiaCookies === "fixture-cookies") {
    return {
      userInfo: fixtureUser,
      attendance: fixtureAttendance,
      marks: fixtureMarks,
      timetable: fixtureTimetable,
      calendar: fixtureCalendar,
    };
  }
  const [userInfo, attendance, marks, timetable, calendar] = await Promise.all([
    srm.getUserInfo(session.academiaCookies),
    srm.getAttendance(session.academiaCookies),
    srm.getMarks(session.academiaCookies),
    srm.getTimetable(session.academiaCookies),
    srm.getCalendar(session.academiaCookies),
  ]);
  return {
    userInfo: userInfo.userInfo ?? fixtureUser,
    attendance: attendance.attendance ?? fixtureAttendance,
    marks: marks.markList ?? fixtureMarks,
    timetable: timetable.timetable ?? fixtureTimetable,
    calendar: calendar.calendar ?? fixtureCalendar,
  };
}
