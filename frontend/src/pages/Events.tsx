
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

/**
 * Halaman daftar event.
 * Digunakan untuk mencari, memfilter, menampilkan,
 * menambah, mengubah, dan menghapus event.
 */
export default function EventsPage() {

  // Mengambil informasi pengguna yang sedang login
  const { user } = useAuth();

  // Memeriksa apakah pengguna memiliki hak akses admin
  const isAdmin = user?.role === "admin";

  // Referensi elemen utama untuk animasi tampilan
  const ref = useRef<HTMLDivElement>(null);

  // State untuk pencarian, kategori, dan pagination
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("");
  const [page, setPage] = useState(1);

  // State untuk mengatur form dan modal
  const [formOpen, setFormOpen] = useState(false);
  const [catOpen, setCatOpen] = useState(false);

  // Menyimpan event yang sedang diedit
  const [editing, setEditing] = useState<EventItem | null>(null);

  // Menyimpan event yang akan dihapus
  const [deleting, setDeleting] = useState<EventItem | null>(null);

  // Membuat URL API berdasarkan pencarian, kategori, dan halaman
  const path = useMemo(() => {
    const params = new URLSearchParams({
      page: String(page),
      per_page: "8",
    });

    if (q.trim()) {
      params.set("q", q.trim());
    }

    if (cat) {
      params.set("category_id", cat);
    }

    return `events?${params.toString()}`;
  }, [q, cat, page]);

  // Mengambil data event dari backend
  const events = useFetch<Paginated<EventItem>>(path);

  // Mengambil data kategori dari backend
  const cats = useFetch<{ data: Category[] }>("categories");

  // Memastikan data kategori selalu berbentuk array
  const categoryList: Category[] = Array.isArray(cats.data?.data)
    ? cats.data.data
    : [];

  // Memastikan data event selalu berbentuk array
  const eventList: EventItem[] = Array.isArray(events.data?.data)
    ? events.data.data
    : [];

  // Menjalankan animasi setelah data selesai dimuat
  useReveal(ref, !events.loading && !cats.loading);

  /**
   * Fungsi untuk menghapus event.
   * Penghapusan dilakukan setelah admin menekan tombol konfirmasi.
   */
  async function confirmDelete() {
    if (!deleting) return;

    try {
      // Mengirim permintaan penghapusan ke backend
      await api(`events/${deleting.id}`, {
        method: "DELETE",
      });

      // Menampilkan notifikasi berhasil
      toast("Event berhasil dihapus.");

      // Menutup modal konfirmasi
      setDeleting(null);

      // Memuat ulang daftar event
      events.reload();

    } catch (e) {
      // Menampilkan pesan jika penghapusan gagal
      toast(errorText(e), "err");
    }
  }

  return (
    <div ref={ref}>

      {/* Header halaman dan tombol khusus admin */}
      <PageHead
        title="Event"
        desc="Cari kegiatan yang sesuai minatmu dan daftar secara online."
        action={
          isAdmin && (
            <div className="flex gap-2">

              {/* Membuka pengelolaan kategori */}
              <button
                className="btn-ghost"
                onClick={() => setCatOpen(true)}
              >
                Kelola kategori
              </button>

              {/* Membuka form untuk menambahkan event */}
              <button
                className="btn-red"
                onClick={() => {
                  setEditing(null);
                  setFormOpen(true);
                }}
              >
                Tambah event
              </button>

            </div>
          )
        }
      />

      {/* Bagian pencarian dan filter kategori */}
      <div
        data-reveal
        className="mb-5 flex flex-col gap-2 sm:flex-row"
      >

        {/* Input pencarian berdasarkan judul atau lokasi */}
        <input
          className="field"
          placeholder="Cari judul atau lokasi"
          aria-label="Cari event"
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setPage(1);
          }}
        />

        {/* Filter berdasarkan kategori event */}
        <select
          className="field sm:w-56"
          aria-label="Filter kategori"
          value={cat}
          onChange={(e) => {
            setCat(e.target.value);
            setPage(1);
          }}
        >
          <option value="">Semua kategori</option>

          {/* Menampilkan kategori jika datanya tersedia */}
          {categoryList.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}

        </select>
      </div>

      {/* Bagian daftar event */}
      <div className="space-y-3">

        {/* Pesan ketika data sedang dimuat */}
        {events.loading && (
          <p className="text-sm text-thai-blue/60">
            Memuat event...
          </p>
        )}

        {/* Menampilkan event jika data tersedia */}
        {!events.loading &&
          !events.error &&
          eventList.length > 0 &&
          eventList.map((event) => (
            <EventRow
              key={event.id}
              ev={event}
              onChange={events.reload}

              // Membuka form edit dengan data event terpilih
              onEdit={(selectedEvent) => {
                setEditing(selectedEvent);
                setFormOpen(true);
              }}

              // Menentukan event yang akan dihapus
              onDelete={setDeleting}
            />
          ))}

        {/* Pesan jika tidak ada event */}
        {!events.loading &&
          !events.error &&
          events.data &&
          eventList.length === 0 && (
            <p className="rounded-lg border border-dashed border-line p-8 text-center text-sm text-thai-blue/60">
              Tidak ada event yang cocok.
              Coba ubah kata kunci atau kategori.
            </p>
          )}

        {/* Pesan jika terjadi kesalahan saat mengambil data */}
        {events.error && (
          <p className="text-sm text-thai-red">
            Gagal memuat event: {events.error}
          </p>
        )}

      </div>

      {/* Navigasi halaman jika jumlah halaman lebih dari satu */}
      {events.data && events.data.last_page > 1 && (
        <div className="mt-6 flex items-center justify-center gap-3 text-sm">

          {/* Tombol menuju halaman sebelumnya */}
          <button
            className="btn-ghost"
            disabled={page <= 1}
            onClick={() => setPage(page - 1)}
          >
            Sebelumnya
          </button>

          {/* Informasi halaman saat ini */}
          <span>
            Halaman {events.data.current_page} dari{" "}
            {events.data.last_page}
          </span>

          {/* Tombol menuju halaman berikutnya */}
          <button
            className="btn-ghost"
            disabled={page >= events.data.last_page}
            onClick={() => setPage(page + 1)}
          >
            Berikutnya
          </button>

        </div>
      )}

      {/* Form untuk menambah atau mengubah event */}
      <EventForm
        open={formOpen}
        onClose={() => setFormOpen(false)}
        editing={editing}
        categories={categoryList}
        onSaved={events.reload}
      />

      {/* Komponen untuk mengelola kategori */}
      <CategoryManager
        open={catOpen}
        onClose={() => setCatOpen(false)}
        categories={categoryList}
        onChange={cats.reload}
      />

      {/* Modal konfirmasi penghapusan event */}
      <Modal
        open={!!deleting}
        onClose={() => setDeleting(null)}
        title="Hapus event?"
      >

        <p className="text-sm">
          Event <b>{deleting?.title}</b> beserta seluruh
          pendaftarannya akan dihapus permanen.
        </p>

        <div className="mt-5 flex justify-end gap-2">

          {/* Membatalkan penghapusan */}
          <button
            className="btn-ghost"
            onClick={() => setDeleting(null)}
          >
            Batal
          </button>

          {/* Menjalankan proses penghapusan */}
          <button
            className="btn-red"
            onClick={confirmDelete}
          >
            Hapus event
          </button>

        </div>
      </Modal>

    </div>
  );
}
