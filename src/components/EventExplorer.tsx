"use client";
import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import TicketCard from "./TicketCard";
import type { EventItem } from "@/lib/events";

export default function EventExplorer({ events, categories }: { events: EventItem[]; categories: string[] }) {
  const [q, setQ] = useState("");
  const [kat, setKat] = useState("Semua");
  const hasil = useMemo(() => {
    const k = q.trim().toLowerCase();
    return events.filter((e) => (kat === "Semua" || e.category === kat) &&
      (!k || [e.title, e.location, e.description].some((t) => t.toLowerCase().includes(k))));
  }, [events, q, kat]);

  return (
    <div>
      <label htmlFor="cari" className="label">Cari event</label>
      <input id="cari" className="input max-w-md" placeholder="Judul, lokasi, atau kata kunci" value={q} onChange={(e) => setQ(e.target.value)} />
      <div className="flex flex-wrap gap-2 mt-4" role="tablist" aria-label="Kategori">
        {["Semua", ...categories].map((c) => (
          <button key={c} role="tab" aria-selected={kat === c} onClick={() => setKat(c)}
            className={`relative rounded-full px-4 py-1.5 text-sm font-semibold ${kat === c ? "text-white" : "text-biru bg-biru-muda"}`}>
            {kat === c && <motion.span layoutId="pil" className="absolute inset-0 rounded-full bg-merah" transition={{ type: "spring", stiffness: 400, damping: 32 }} />}
            <span className="relative">{c}</span>
          </button>
        ))}
      </div>
      <motion.div layout className="grid gap-4 mt-6 md:grid-cols-2">
        <AnimatePresence mode="popLayout">
          {hasil.map((e) => (
            <motion.div key={e.id} layout initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.96 }}>
              <TicketCard e={e} />
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>
      {!hasil.length && <p className="mt-8 text-redup">Tidak ada event yang cocok. Coba kata kunci lain atau pilih kategori Semua.</p>}
    </div>
  );
}
