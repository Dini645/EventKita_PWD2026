import EventExplorer from "@/components/EventExplorer";
import { listCategories, listEvents } from "@/lib/events";

export const dynamic = "force-dynamic";

export default async function DaftarEvent() {
  const [events, categories] = await Promise.all([listEvents(), listCategories()]);
  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      <h1 className="text-4xl font-bold text-biru">Daftar event</h1>
      <p className="text-redup mt-1 mb-4">Pilih event yang sesuai minat Anda, lalu buka detailnya untuk mendaftar.</p>
      <EventExplorer events={events} categories={categories.map((c) => c.name)} />
    </div>
  );
}
