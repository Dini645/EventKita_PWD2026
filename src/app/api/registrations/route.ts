import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { guard } from "@/lib/api";

export async function GET() {
  const g = await guard();
  if (g.error) return g.error;
  const rows = await db.registration.findMany({
    where: { userId: g.session.uid },
    include: { event: { include: { category: true } } },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(rows);
}
