import Hero from "@/components/Hero";
import Steps from "@/components/Steps";
import TicketCard from "@/components/TicketCard";
import Link from "next/link";
import { listEvents } from "@/lib/events";

export const dynamic = "force-dynamic";

export default async function Beranda() {
  const aktif = (await listEvents()).filter((e) => e.status === "aktif");
  return (
    <>
      <Hero events={aktif.slice(0, 3)} />
      <Steps />
      <section className="max-w-5xl mx-auto px-4 pb-20">
        <div className="flex items-end justify-between mb-6">
          <h2 className="text-3xl font-bold text-biru">Event terdekat</h2>
          <Link href="/events" className="text-merah font-semibold underline">Lihat semua</Link>
        </div>
        <div className="grid gap-4 md:grid-cols-2">{aktif.slice(0, 4).map((e) => <TicketCard key={e.id} e={e} />)}</div>
      </section>
    </>
  );
}
