import bcrypt from "bcryptjs";
import { db } from "@/lib/db";
import { fail } from "@/lib/api";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const b = await req.json().catch(() => ({}));
  const name = String(b.name ?? "").trim();
  const email = String(b.email ?? "").trim().toLowerCase();
  const password = String(b.password ?? "");
  const role = b.role === "admin" ? "admin" : "user";

  if (!name || !email || !password) return fail("Nama, email, dan kata sandi wajib diisi.");
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return fail("Format email tidak valid.");
  if (password.length < 6) return fail("Kata sandi minimal 6 karakter.");
  if (role === "admin" && (!process.env.ADMIN_CODE || b.adminCode !== process.env.ADMIN_CODE)) return fail("Kode admin salah.", 403);
  if (await db.user.findUnique({ where: { email } })) return fail("Email sudah terdaftar. Silakan masuk.", 409);

  await db.user.create({ data: { name, email, role, passwordHash: await bcrypt.hash(password, 10) } });
  return NextResponse.json({ message: "Akun berhasil dibuat." }, { status: 201 });
}
