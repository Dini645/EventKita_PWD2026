import { NextResponse } from "next/server";
import { getSession } from "./session";
import type { Session } from "./jwt";

export const fail = (message: string, status = 400) => NextResponse.json({ error: message }, { status });

export async function guard(role?: "admin"): Promise<{ session: Session; error: null } | { session: null; error: NextResponse }> {
  const session = await getSession();
  if (!session) return { session: null, error: fail("Silakan masuk terlebih dahulu.", 401) };
  if (role && session.role !== role) return { session: null, error: fail("Akses ditolak. Hanya untuk admin.", 403) };
  return { session, error: null };
}
