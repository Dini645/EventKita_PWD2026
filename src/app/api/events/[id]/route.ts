import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { fail, guard } from "@/lib/api";
import { getEvent, parseEventInput } from "@/lib/events";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_: Request, { params }: Ctx) {
  const e = await getEvent((await params).id);
  return e ? NextResponse.json(e) : fail("Event tidak ditemukan.", 404);
}

export async function PUT(req: Request, { params }: Ctx) {
  const g = await guard("admin");
  if (g.error) return g.error;
  const { id } = await params;
  const old = await getEvent(id);
  if (!old) return fail("Event tidak ditemukan.", 404);
  const p = parseEventInput(await req.json().catch(() => ({})));
  if (!("data" in p)) return fail(p.error);
  if (p.data.quota < old.registered) return fail(`Kuota tidak boleh lebih kecil dari jumlah pendaftar (${old.registered}).`);
  return NextResponse.json(await db.event.update({ where: { id }, data: p.data }));
}

export async function DELETE(_: Request, { params }: Ctx) {
  const g = await guard("admin");
  if (g.error) return g.error;
  const { id } = await params;
  if (!(await getEvent(id))) return fail("Event tidak ditemukan.", 404);
  await db.event.delete({ where: { id } });
  return NextResponse.json({ message: "Event dihapus." });
}
