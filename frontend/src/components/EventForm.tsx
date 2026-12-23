import { useEffect, useState } from "react";
import { api, errorText } from "@/lib/api";
import { toLocalInput } from "@/lib/format";
import type { Category, EventItem } from "@/lib/types";
import { Modal } from "./Modal";
import { toast } from "./Toast";

const empty = { category_id: "", title: "", description: "", location: "", event_date: "", quota: "50", status: "open" };

export function EventForm({ open, onClose, editing, categories, onSaved }: {
  open: boolean; onClose: () => void; editing: EventItem | null; categories: Category[]; onSaved: () => void;
}) {
  const [f, setF] = useState(empty);
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!open) return;
    setErr(null);
    setF(editing ? {
      category_id: String(editing.category_id), title: editing.title, description: editing.description, location: editing.location,
      event_date: toLocalInput(editing.event_date), quota: String(editing.quota), status: editing.status,
    } : { ...empty, category_id: categories[0] ? String(categories[0].id) : "" });
  }, [open, editing, categories]);

  const set = (k: keyof typeof empty) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setF({ ...f, [k]: e.target.value });

  async function submit(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setErr(null);
    try {
      const body = { ...f, category_id: Number(f.category_id), quota: Number(f.quota), event_date: new Date(f.event_date).toISOString() };
      await api(editing ? `events/${editing.id}` : "events", { method: editing ? "PUT" : "POST", body });
      toast(editing ? "Event disimpan." : "Event ditambahkan.");
      onSaved(); onClose();
    } catch (e) { setErr(errorText(e)); }
    finally { setBusy(false); }
  }

  return (
    <Modal open={open} onClose={onClose} title={editing ? "Ubah event" : "Tambah event"} wide>
      <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
        {err && <div role="alert" className="rounded-md border-l-4 border-thai-red bg-thai-red/5 px-3 py-2 text-sm text-thai-red-dark sm:col-span-2">{err}</div>}
        <div className="sm:col-span-2"><label className="label" htmlFor="t">Judul</label><input id="t" className="field" required value={f.title} onChange={set("title")} /></div>
        <div><label className="label" htmlFor="c">Kategori</label>
          <select id="c" className="field" required value={f.category_id} onChange={set("category_id")}>
            <option value="" disabled>Pilih kategori</option>
            {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select></div>
        <div><label className="label" htmlFor="s">Status</label>
          <select id="s" className="field" value={f.status} onChange={set("status")}>
            <option value="open">Dibuka</option><option value="closed">Ditutup</option><option value="cancelled">Dibatalkan</option>
          </select></div>
        <div><label className="label" htmlFor="d">Tanggal & waktu</label><input id="d" type="datetime-local" className="field" required value={f.event_date} onChange={set("event_date")} /></div>
        <div><label className="label" htmlFor="q">Kuota</label><input id="q" type="number" min={1} className="field" required value={f.quota} onChange={set("quota")} /></div>
        <div className="sm:col-span-2"><label className="label" htmlFor="l">Lokasi</label><input id="l" className="field" required value={f.location} onChange={set("location")} /></div>
        <div className="sm:col-span-2"><label className="label" htmlFor="ds">Deskripsi</label><textarea id="ds" rows={4} className="field" required value={f.description} onChange={set("description")} /></div>
        <div className="flex justify-end gap-2 sm:col-span-2">
          <button type="button" className="btn-ghost" onClick={onClose}>Batal</button>
          <button className="btn-red" disabled={busy}>{busy ? "Menyimpan…" : "Simpan event"}</button>
        </div>
      </form>
    </Modal>
  );
}
