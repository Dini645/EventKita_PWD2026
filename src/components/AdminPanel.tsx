"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import type { EventItem } from "@/lib/events";
import { dariInputWaktu, formatTanggal, keInputWaktu } from "@/lib/format";

const kosong = { title: "", category: "", eventDate: "", location: "", quota: "50", status: "aktif", description: "" };

export default function AdminPanel({ name, events, categories }: { name: string; events: EventItem[]; categories: string[] }) {
  const router = useRouter();
  const [f, setF] = useState(kosong);
  const [editId, setEditId] = useState<string | null>(null);
  const [hapus, setHapus] = useState<EventItem | null>(null);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setF({ ...f, [k]: e.target.value });
  const total = events.reduce((a, e) => a + e.registered, 0);

  async function simpan(e: React.FormEvent) {
    e.preventDefault(); setErr("");
    if (!f.title.trim() || !f.category.trim() || !f.eventDate || !f.location.trim() || !f.description.trim()) return setErr("Lengkapi semua kolom.");
    setBusy(true);
    const r = await fetch(editId ? `/api/events/${editId}` : "/api/events", { method: editId ? "PUT" : "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...f, quota: Number(f.quota), eventDate: dariInputWaktu(f.eventDate) }) });
    const d = await r.json().catch(() => ({}));
    setBusy(false);
    if (!r.ok) return setErr(d.error ?? "Gagal menyimpan event.");
    setF(kosong); setEditId(null); router.refresh();
  }
  function ubah(e: EventItem) {
    setEditId(e.id); setErr("");
    setF({ title: e.title, category: e.category, eventDate: keInputWaktu(e.eventDate), location: e.location, quota: String(e.quota), status: e.status, description: e.description });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  async function konfirmasiHapus() {
    if (!hapus) return;
    const r = await fetch(`/api/events/${hapus.id}`, { method: "DELETE" });
    if (!r.ok) setErr("Gagal menghapus event.");
    setHapus(null); router.refresh();
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      <h1 className="text-4xl font-bold text-biru">Kelola event</h1>
      <p className="text-redup mt-1">Halo, {name}. Tambah, ubah, atau hapus event di sini.</p>
      <div className="grid grid-cols-2 gap-3 my-6 max-w-md">
        <div className="kartu p-4 border-l-4 !border-l-merah"><p className="text-sm text-redup">Total event</p><p className="text-3xl font-bold font-display">{events.length}</p></div>
        <div className="kartu p-4 border-l-4 !border-l-biru"><p className="text-sm text-redup">Total pendaftar</p><p className="text-3xl font-bold font-display">{total}</p></div>
      </div>

      <form onSubmit={simpan} className="kartu p-5" noValidate>
        <h2 className="text-xl font-bold">{editId ? "Ubah event" : "Tambah event"}</h2>
        <div className="grid sm:grid-cols-2 gap-x-4">
          <div><label className="label" htmlFor="title">Judul</label><input id="title" className="input" value={f.title} onChange={set("title")} /></div>
          <div><label className="label" htmlFor="category">Kategori</label>
            <input id="category" list="kat" className="input" value={f.category} onChange={set("category")} />
            <datalist id="kat">{categories.map((c) => <option key={c} value={c} />)}</datalist></div>
          <div><label className="label" htmlFor="eventDate">Tanggal dan waktu (WIB)</label><input id="eventDate" type="datetime-local" className="input" value={f.eventDate} onChange={set("eventDate")} /></div>
          <div><label className="label" htmlFor="location">Lokasi</label><input id="location" className="input" value={f.location} onChange={set("location")} /></div>
          <div><label className="label" htmlFor="quota">Kuota</label><input id="quota" type="number" min={1} className="input" value={f.quota} onChange={set("quota")} /></div>
          <div><label className="label" htmlFor="status">Status</label>
            <select id="status" className="input" value={f.status} onChange={set("status")}><option value="aktif">Aktif</option><option value="dibatalkan">Dibatalkan</option><option value="selesai">Selesai</option></select></div>
        </div>
        <label className="label" htmlFor="description">Deskripsi</label>
        <textarea id="description" rows={3} className="input" value={f.description} onChange={set("description")} />
        <p role="alert" className="text-sm text-merah mt-2 min-h-5">{err}</p>
        <div className="flex gap-2 mt-2">
          <button disabled={busy} className="btn btn-biru">{busy ? "Menyimpan…" : editId ? "Simpan perubahan" : "Tambah event"}</button>
          {editId && <button type="button" className="btn btn-garis" onClick={() => { setEditId(null); setF(kosong); setErr(""); }}>Batal ubah</button>}
        </div>
      </form>

      <div className="kartu mt-8 overflow-x-auto">
        <table className="w-full text-sm min-w-[640px]">
          <thead><tr className="text-left text-redup bg-biru-muda"><th className="p-3">Judul</th><th className="p-3">Tanggal</th><th className="p-3">Lokasi</th><th className="p-3">Kuota</th><th className="p-3">Status</th><th className="p-3" /></tr></thead>
          <tbody>
            {events.map((e) => (
              <tr key={e.id} className="border-t border-garis">
                <td className="p-3 font-semibold">{e.title}</td><td className="p-3">{formatTanggal(e.eventDate)}</td><td className="p-3">{e.location}</td>
                <td className="p-3">{e.registered}/{e.quota}</td><td className="p-3 capitalize">{e.status}</td>
                <td className="p-3 whitespace-nowrap text-right">
                  <button className="btn btn-garis !py-1" onClick={() => ubah(e)}>Ubah</button>{" "}
                  <button className="btn btn-garis !py-1 !text-merah" onClick={() => setHapus(e)}>Hapus</button>
                </td>
              </tr>
            ))}
            {!events.length && <tr><td colSpan={6} className="p-6 text-redup">Belum ada event. Tambahkan event pertama lewat formulir di atas.</td></tr>}
          </tbody>
        </table>
      </div>

      <AnimatePresence>
        {hapus && (
          <motion.div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={() => setHapus(null)} role="dialog" aria-modal="true" aria-label="Konfirmasi hapus">
            <motion.div className="kartu p-6 max-w-sm w-full" initial={{ y: 16, scale: 0.97 }} animate={{ y: 0, scale: 1 }} exit={{ y: 16, scale: 0.97 }} onClick={(ev) => ev.stopPropagation()}>
              <h2 className="text-xl font-bold">Hapus event?</h2>
              <p className="text-redup mt-2">“{hapus.title}” beserta {hapus.registered} pendaftarannya akan dihapus permanen.</p>
              <div className="flex gap-2 mt-5 justify-end">
                <button className="btn btn-garis" onClick={() => setHapus(null)}>Batal</button>
                <button className="btn btn-merah" onClick={konfirmasiHapus}>Hapus event</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
