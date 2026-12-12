import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { fail, guard } from "@/lib/api";
import { getEvent } from "@/lib/events";

type Ctx = { params: Promise<{ id: string }> };

export async function POST(_: Request, { params }: Ctx) {
  const g = await guard();
  if (g.error) return g.error;
  if (g.session.role === "admin") return fail("Akun admin tidak dapat mendaftar event.", 403);
  const { id } = await params;
  const e = await getEvent(id);
  if (!e) return fail("Event tidak ditemukan.", 404);
  if (e.status === "dibatalkan") return fail("Event ini dibatalkan.");
  if (e.status === "selesai") return fail("Event ini sudah selesai.");
  const userId = g.session.uid;
  try {
    await db.$transaction(async (tx) => {
      if (await tx.registration.findUnique({ where: { userId_eventId: { userId, eventId: id } } })) throw new Error("DUPLIKAT");
      if ((await tx.registration.count({ where: { eventId: id } })) >= e.quota) throw new Error("PENUH");
      await tx.registration.create({ data: { userId, eventId: id } });
    });
  } catch (err) {
    const m = err instanceof Error ? err.message : "";
    if (m === "DUPLIKAT") return fail("Anda sudah terdaftar di event ini.", 409);
    if (m === "PENUH") return fail("Kuota event sudah penuh.", 409);
    throw err;
  }
  return NextResponse.json({ message: "Pendaftaran berhasil." }, { status: 201 });
}

export async function DELETE(_: Request, { params }: Ctx) {
  const g = await guard();
  if (g.error) return g.error;
  const { id } = await params;
  const r = await db.registration.deleteMany({ where: { userId: g.session.uid, eventId: id } });
  return r.count ? NextResponse.json({ message: "Pendaftaran dibatalkan." }) : fail("Anda belum terdaftar di event ini.", 404);
}
