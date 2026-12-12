import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { fail } from "@/lib/api";
import { createSession } from "@/lib/session";

export async function POST(req: Request) {
  const b = await req.json().catch(() => ({}));
  const email = String(b.email ?? "").trim().toLowerCase();
  const password = String(b.password ?? "");
  const role = b.role === "admin" ? "admin" : "user";
  if (!email || !password) return fail("Email dan kata sandi wajib diisi.");

  const user = await db.user.findUnique({ where: { email } });
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) return fail("Email atau kata sandi salah.", 401);
  if (user.role !== role) return fail(user.role === "admin" ? "Ini akun admin. Pilih tab Admin." : "Ini akun pengguna. Pilih tab Pengguna.", 403);

  await createSession({ uid: user.id, name: user.name, role: user.role === "admin" ? "admin" : "user" });
  return NextResponse.json({ user: { name: user.name, role: user.role } });
}
