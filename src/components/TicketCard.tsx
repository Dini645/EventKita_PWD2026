import Link from "next/link";
import type { EventItem } from "@/lib/events";
import { bulanSingkat, hariAngka } from "@/lib/format";

export default function TicketCard({ e }: { e: EventItem }) {
  const pct = Math.min(100, Math.round((e.registered / e.quota) * 100));
  const penuh = e.registered >= e.quota;
  const badge = e.status !== "aktif" ? (e.status === "dibatalkan" ? "Dibatalkan" : "Selesai") : penuh ? "Penuh" : null;
  return (
    <Link href={`/events/${e.id}`} className="tiket kartu flex overflow-hidden transition-shadow hover:shadow-lg">
      <div className="bg-biru text-white w-20 shrink-0 flex flex-col items-center justify-center font-display">
        <span className="text-3xl font-bold leading-none">{hariAngka(e.eventDate)}</span>
        <span className="text-xs mt-1">{bulanSingkat(e.eventDate)}</span>
      </div>
      <div className="flex-1 p-4 border-l-2 border-dashed border-garis min-w-0">
        <div className="flex items-center justify-between gap-2 text-xs">
          <span className="font-semibold text-merah">{e.category}</span>
          {badge && <span className="bg-biru-muda text-biru rounded-full px-2 py-0.5 font-semibold">{badge}</span>}
        </div>
        <h3 className="text-lg font-bold leading-snug mt-1">{e.title}</h3>
        <p className="text-sm text-redup">{e.location}</p>
        <div className="h-1.5 bg-biru-muda rounded-full mt-3 overflow-hidden"><div className="h-full bg-merah" style={{ width: `${pct}%` }} /></div>
        <p className="text-xs text-redup mt-1">{e.registered} dari {e.quota} kursi terisi</p>
      </div>
    </Link>
  );
}
