import { Link } from "react-router-dom";
import { useRef } from "react";
import { useAuth } from "@/components/AuthProvider";
import { EventRow } from "@/components/EventRow";
import { PageHead } from "@/components/PageHead";
import { useReveal } from "@/components/useReveal";
import { useFetch } from "@/lib/hooks";
import type { EventItem, Paginated } from "@/lib/types";

type Stats = { role: string; stats: Record<string, number> };
const LABELS: Record<string, string> = {
  users: "Pengguna", events: "Total event", registrations: "Pendaftaran", upcoming_open: "Event akan datang",
  my_registrations: "Event yang kamu ikuti",
};

export default function Dashboard() {
  const { user } = useAuth();
  const ref = useRef<HTMLDivElement>(null);
  const stats = useFetch<Stats>("dashboard");
  const events = useFetch<Paginated<EventItem>>("events?status=open&per_page=4");
  useReveal(ref, !stats.loading && !events.loading);

  return (
    <div ref={ref}>
      <PageHead title={`Halo, ${user?.name?.split(" ")[0] ?? ""}`} desc={user?.role === "admin" ? "Ringkasan aktivitas seluruh sistem." : "Lihat event terdekat dan pantau pendaftaranmu."} />

      <section data-reveal className="mb-8 grid grid-cols-2 divide-x divide-line overflow-hidden rounded-lg border border-line bg-white md:grid-cols-4">
        {Object.entries(stats.data?.stats ?? {}).map(([k, v]) => (
          <div key={k} className="px-5 py-4">
            <div className="font-display text-4xl font-bold text-thai-red">{v}</div>
            <div className="mt-1 text-sm text-thai-blue/70">{LABELS[k] ?? k}</div>
          </div>
        ))}
        {stats.loading && <div className="col-span-full px-5 py-6 text-sm text-thai-blue/60">Memuat statistik…</div>}
      </section>

      <div data-reveal className="mb-3 flex items-center justify-between">
        <h2 className="text-xl font-semibold">Event terdekat</h2>
        <Link to="/events" className="text-sm font-semibold text-thai-red hover:underline">Lihat semua event</Link>
      </div>
      <div className="space-y-3">
        {events.data?.data.map((e) => <EventRow key={e.id} ev={e} onChange={events.reload} />)}
        {events.data && events.data.data.length === 0 && <p className="rounded-lg border border-dashed border-line p-8 text-center text-sm text-thai-blue/60">Belum ada event yang dibuka.</p>}
        {events.error && <p className="text-sm text-thai-red">{events.error}</p>}
      </div>
    </div>
  );
}
