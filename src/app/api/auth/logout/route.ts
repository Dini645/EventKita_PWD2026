import { NextResponse } from "next/server";
import { destroySession } from "@/lib/session";
import { guard } from "@/lib/api";

export async function POST() {
  const g = await guard();
  if (g.error) return g.error;
  await destroySession();
  return NextResponse.json({ message: "Berhasil keluar." });
}
