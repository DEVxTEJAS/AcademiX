import { SignJWT, jwtVerify } from "jose";

const COOKIE = "ax_session";

export function cookieName() {
  return COOKIE;
}

export async function signSessionToken(
  payload: { sid: string; uid: string },
  secret: string,
): Promise<string> {
  const key = new TextEncoder().encode(secret);
  return new SignJWT({ sid: payload.sid, uid: payload.uid })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(key);
}

export async function verifySessionToken(
  token: string,
  secret: string,
): Promise<{ sid: string; uid: string } | null> {
  try {
    const key = new TextEncoder().encode(secret);
    const { payload } = await jwtVerify(token, key, { algorithms: ["HS256"] });
    const sid = typeof payload.sid === "string" ? payload.sid : null;
    const uid = typeof payload.uid === "string" ? payload.uid : null;
    if (!sid || !uid) return null;
    return { sid, uid };
  } catch {
    return null;
  }
}
