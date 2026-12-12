import Link from "next/link";
import { notFound } from "next/navigation";
import RegisterButton from "@/components/RegisterButton";
import { db } from "@/lib/db";
import { getEvent } from "@/lib/events";
import { formatTanggal, formatWaktu } from "@/lib/format";
import { getSession } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function DetailEvent({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const e = await getEvent(id);
  if (!e) notFound();
  const s = await getSession();
  const reg = s ? await db.registration.findUnique({ where: { userId_eventId: { userId: s.uid, eventId: id } } }) : null;
  const penuh = e.registered >= e.quota;
  const blocked = e.status === "dibatalkan" ? "Event dibatalkan" : e.status === "selesai" ? "Event sudah selesai" : penuh ? "Kuota penuh" : null;
  const pct = Math.min(100, Math.round((e.registered / e.quota) * 100));

  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      <Link href="/events" className="text-sm text-merah font-semibold underline">Kembali ke daftar event</Link>
      <div className="grid md:grid-cols-[1fr_320px] gap-8 mt-4">
        <article>
          <p className="text-sm font-semibold text-merah">{e.category}</p>
          <h1 className="text-4xl font-extrabold text-biru mt-1">{e.title}</h1>
          <dl className="mt-5 grid grid-cols-[auto_1fr] gap-x-6 gap-y-1 text-sm">
            <dt className="text-redup">Tanggal</dt><dd className="font-semibold">{formatTanggal(e.eventDate)}</dd>
            <dt className="text-redup">Waktu</dt><dd className="font-semibold">{formatWaktu(e.eventDate)}</dd>
            <dt className="text-redup">Lokasi</dt><dd className="font-semibold">{e.location}</dd>
            <dt className="text-redup">Status</dt><dd className="font-semibold capitalize">{e.status}</dd>
          </dl>
          <p className="mt-6 leading-relaxed max-w-prose whitespace-pre-line">{e.description}</p>
        </article>
        <aside className="kartu p-5 h-fit">
          <h2 className="text-lg font-bold">Kuota</h2>
          <div className="h-2 bg-biru-muda rounded-full mt-3 overflow-hidden"><div className="h-full bg-merah" style={{ width: `${pct}%` }} /></div>
          <p className="text-sm text-redup mt-1 mb-4">{e.registered} dari {e.quota} kursi terisi</p>
          <RegisterButton eventId={e.id} registered={!!reg} blocked={blocked} loggedIn={!!s} isAdmin={s?.role === "admin"} />
        </aside>
      </div>
    </div>
  );
}
