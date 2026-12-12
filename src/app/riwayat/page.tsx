import Link from "next/link";
import { redirect } from "next/navigation";
import RegisterButton from "@/components/RegisterButton";
import { db } from "@/lib/db";
import { formatTanggal, formatWaktu } from "@/lib/format";
import { getSession } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function Riwayat() {
  const s = await getSession();
  if (!s) redirect("/login?next=/riwayat");
  const rows = await db.registration.findMany({
    where: { userId: s.uid }, orderBy: { createdAt: "desc" },
    include: { event: { include: { category: true } } },
  });
  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <h1 className="text-4xl font-bold text-biru">Riwayat pendaftaran</h1>
      <p className="text-redup mt-1 mb-6">Halo, {s.name}. Anda terdaftar di {rows.length} event.</p>
      {rows.length === 0 ? (
        <div className="kartu p-6">
          <p>Belum ada pendaftaran.</p>
          <Link href="/events" className="btn btn-merah mt-4">Cari event</Link>
        </div>
      ) : (
        <ul className="space-y-3">
          {rows.map((r) => (
            <li key={r.id} className="kartu p-4 flex flex-wrap items-center gap-4 justify-between">
              <div>
                <p className="text-xs font-semibold text-merah">{r.event.category.name}</p>
                <Link href={`/events/${r.eventId}`} className="font-display text-lg font-bold hover:underline">{r.event.title}</Link>
                <p className="text-sm text-redup">{formatTanggal(r.event.eventDate)}, {formatWaktu(r.event.eventDate)} - {r.event.location}</p>
                <p className="text-xs text-redup">Mendaftar pada {formatTanggal(r.createdAt)}</p>
              </div>
              <div className="w-48"><RegisterButton eventId={r.eventId} registered blocked={null} loggedIn isAdmin={false} /></div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
