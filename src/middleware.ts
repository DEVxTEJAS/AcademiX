import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { verifySessionToken } from "@/lib/auth/session-token";

const PUBLIC_PREFIXES = ["/login", "/api/health", "/api/webhooks"];

function isPublic(path: string) {
  if (path.startsWith("/_next") || path.startsWith("/favicon")) return true;
  return PUBLIC_PREFIXES.some((p) => path === p || path.startsWith(`${p}/`));
}

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (isPublic(pathname)) return NextResponse.next();

  const secret =
    process.env.APP_SESSION_SECRET ??
    (process.env.NODE_ENV === "development" ? "dev-insecure-secret-change-me" : "");
  if (!secret) return NextResponse.redirect(new URL("/login", req.url));

  const token = req.cookies.get("ax_session")?.value;
  if (!token) return NextResponse.redirect(new URL("/login", req.url));

  const payload = await verifySessionToken(token, secret);
  if (!payload) return NextResponse.redirect(new URL("/login", req.url));

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next|favicon.ico).*)"],
};
