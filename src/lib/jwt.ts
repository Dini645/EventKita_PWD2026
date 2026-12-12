import { SignJWT, jwtVerify } from "jose";

export type Session = { uid: string; name: string; role: "admin" | "user" };
export const COOKIE = "ek_session";

function secret() {
  const s = process.env.JWT_SECRET;
  if (!s || s.length < 16) throw new Error("JWT_SECRET belum diisi di .env (minimal 16 karakter).");
  return new TextEncoder().encode(s);
}

export async function signToken(s: Session) {
  return new SignJWT({ name: s.name, role: s.role })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(s.uid)
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(secret());
}

export async function verifyToken(token: string): Promise<Session | null> {
  try {
    const { payload } = await jwtVerify(token, secret());
    if (!payload.sub) return null;
    return { uid: payload.sub, name: String(payload.name ?? ""), role: payload.role === "admin" ? "admin" : "user" };
  } catch {
    return null;
  }
}
