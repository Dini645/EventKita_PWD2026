import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { fail, guard } from "@/lib/api";
import { listEvents, parseEventInput } from "@/lib/events";

export async function GET(req: Request) {
  const sp = new URL(req.url).searchParams;
  return NextResponse.json(await listEvents({ q: sp.get("q") ?? undefined, kategori: sp.get("kategori") ?? undefined }));
}

export async function POST(req: Request) {
  const g = await guard("admin");
  if (g.error) return g.error;
  const p = parseEventInput(await req.json().catch(() => ({})));
  if (!("data" in p)) return fail(p.error);
  const created = await db.event.create({ data: p.data });
  return NextResponse.json(created, { status: 201 });
}
