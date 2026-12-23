import { useMemo, useRef, useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import { CategoryManager } from "@/components/CategoryManager";
import { EventForm } from "@/components/EventForm";
import { EventRow } from "@/components/EventRow";
import { Modal } from "@/components/Modal";
import { PageHead } from "@/components/PageHead";
import { toast } from "@/components/Toast";
import { useReveal } from "@/components/useReveal";
import { api, errorText } from "@/lib/api";
import { useFetch } from "@/lib/hooks";
import type { Category, EventItem, Paginated } from "@/lib/types";

/** Halaman daftar event: cari, filter, pagination, dan CRUD untuk admin. */
export default function EventsPage() {
  // Ambil data user yang login untuk menentukan apakah dia admin
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";
  const ref = useRef<HTMLDivElement>(null); // dipakai untuk animasi muncul

  // State pencarian, filter, dan halaman
  const [q, setQ] = useState("");       // kata kunci
  const [cat, setCat] = useState("");   // kategori terpilih
  const [page, setPage] = useState(1);  // nomor halaman

  // State untuk form dan dialog
  const [formOpen, setFormOpen] = useState(false); // form tambah/ubah event
  const [catOpen, setCatOpen] = useState(false);   // kelola kategori
  const [editing, setEditing] = useState<EventItem | null>(null);   // event yang diubah
  const [deleting, setDeleting] = useState<EventItem | null>(null); // event yang akan dihapus

  // Susun URL API; dihitung ulang hanya saat q, cat, atau page berubah
  const path = useMemo(() => {
    const p = new URLSearchParams({ page: String(page), per_page: "8" }); // 8 event per halaman
    if (q) p.set("q", q);
    if (cat) p.set("category_id", cat);
    return `events?${p}`;
  }, [q, cat, page]);

  // Ambil data event dan kategori dari backend
  const events = useFetch<Paginated<EventItem>>(path);
  const cats = useFetch<{ data: Category[] }>("categories");
  useReveal(ref, !events.loading && !cats.loading);

  /** Menghapus event setelah admin mengonfirmasi. */
  async function confirmDelete() {
    if (!deleting) return;
    // Berhasil: tampilkan notifikasi, tutup dialog, muat ulang daftar. Gagal: tampilkan error.
    try { await api(`events/${deleting.id}`, { method: "DELETE" }); toast("Event dihapus."); setDeleting(null); events.reload(); }
    catch (e) { toast(errorText(e), "err"); }
  }

  return (
    <div ref={ref}>
      {/* Judul halaman; tombol hanya muncul untuk admin */}
      <PageHead title="Event" desc="Cari kegiatan yang sesuai minatmu dan daftar secara online."
        action={isAdmin && (
          <div className="flex gap-2">
            <button className="btn-ghost" onClick={() => setCatOpen(true)}>Kelola kategori</button>
            {/* editing dikosongkan agar form dalam mode tambah */}
            <button className="btn-red" onClick={() => { setEditing(null); setFormOpen(true); }}>Tambah event</button>
          </div>
        )} />

      {/* Pencarian dan filter; halaman kembali ke 1 saat nilainya berubah */}
      <div data-reveal className="mb-5 flex flex-col gap-2 sm:flex-row">
        <input className="field" placeholder="Cari judul atau lokasi" aria-label="Cari event" value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} />
        <select className="field sm:w-56" aria-label="Filter kategori" value={cat} onChange={(e) => { setCat(e.target.value); setPage(1); }}>
          <option value="">Semua kategori</option>
          {cats.data?.data.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </div>

      {/* Daftar event beserta status memuat, kosong, dan error */}
      <div className="space-y-3">
        {events.data?.data.map((e) => (
          <EventRow key={e.id} ev={e} onChange={events.reload} onEdit={(x) => { setEditing(x); setFormOpen(true); }} onDelete={setDeleting} />
        ))}
        {events.loading && <p className="text-sm text-thai-blue/60">Memuat event…</p>}
        {events.data?.data.length === 0 && <p className="rounded-lg border border-dashed border-line p-8 text-center text-sm text-thai-blue/60">Tidak ada event yang cocok. Coba ubah kata kunci atau kategori.</p>}
        {events.error && <p className="text-sm text-thai-red">{events.error}</p>}
      </div>

      {/* Pagination, hanya tampil jika lebih dari satu halaman */}
      {events.data && events.data.last_page > 1 && (
        <div className="mt-6 flex items-center justify-center gap-3 text-sm">
          <button className="btn-ghost" disabled={page <= 1} onClick={() => setPage(page - 1)}>Sebelumnya</button>
          <span>Halaman {events.data.current_page} dari {events.data.last_page}</span>
          <button className="btn-ghost" disabled={page >= events.data.last_page} onClick={() => setPage(page + 1)}>Berikutnya</button>
        </div>
      )}

      {/* Form event, pengelola kategori, dan dialog konfirmasi hapus */}
      <EventForm open={formOpen} onClose={() => setFormOpen(false)} editing={editing} categories={cats.data?.data ?? []} onSaved={events.reload} />
      <CategoryManager open={catOpen} onClose={() => setCatOpen(false)} categories={cats.data?.data ?? []} onChange={cats.reload} />
      <Modal open={!!deleting} onClose={() => setDeleting(null)} title="Hapus event?">
        <p className="text-sm">Event <b>{deleting?.title}</b> beserta seluruh pendaftarannya akan dihapus permanen.</p>
        <div className="mt-5 flex justify-end gap-2">
          <button className="btn-ghost" onClick={() => setDeleting(null)}>Batal</button>
          <button className="btn-red" onClick={confirmDelete}>Hapus event</button>
        </div>
      </Modal>
    </div>
  );
}