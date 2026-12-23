
import { useRef } from "react";
import { useAuth } from "@/components/AuthProvider";
import { PageHead } from "@/components/PageHead";
import { toast } from "@/components/Toast";
import { useReveal } from "@/components/useReveal";
import { api, errorText } from "@/lib/api";
import { fmtDate, fmtDateTime } from "@/lib/format";
import { useFetch } from "@/lib/hooks";
import type { Registration } from "@/lib/types";

/** Halaman profil untuk menampilkan data akun dan riwayat pendaftaran event. */
export default function ProfilePage() {
  // Mengambil informasi user yang sedang login
  const { user } = useAuth();

  // Referensi elemen untuk menjalankan animasi
  const ref = useRef<HTMLDivElement>(null);

  // Mengambil riwayat pendaftaran dari backend
  const regs = useFetch<{ data: Registration[] }>("my/registrations");

  // Menjalankan animasi setelah proses loading selesai
  useReveal(ref, !regs.loading);

  // Memastikan data pendaftaran berbentuk array
  const registrationList = Array.isArray(regs.data?.data)
    ? regs.data.data
    : [];

  /** Fungsi untuk membatalkan pendaftaran event. */
  async function cancel(r: Registration) {
    try {
      // Mengirim permintaan pembatalan ke backend
      await api(`events/${r.event_id}/register`, {
        method: "DELETE",
      });

      // Menampilkan notifikasi dan memperbarui data
      toast("Pendaftaran berhasil dibatalkan.");
      regs.reload();
    } catch (e) {
      // Menampilkan pesan jika pembatalan gagal
      toast(errorText(e), "err");
    }
  }

  return (
    <div ref={ref}>
      {/* Judul halaman profil */}
      <PageHead
        title="Profil & riwayat"
        desc="Data akunmu dan semua event yang pernah kamu daftar."
      />

      {/* Menampilkan informasi akun pengguna */}
      <section
        data-reveal
        className="mb-8 grid gap-4 rounded-lg border border-line bg-white p-5 sm:grid-cols-3"
      >
        <div>
          <div className="text-xs text-thai-blue/60">Nama</div>
          <div className="font-semibold">
            {user?.name ?? "-"}
          </div>
        </div>

        <div>
          <div className="text-xs text-thai-blue/60">Email</div>
          <div className="font-semibold">
            {user?.email ?? "-"}
          </div>
        </div>

        <div>
          <div className="text-xs text-thai-blue/60">Peran</div>
          <div className="font-semibold">
            {user?.role === "admin" ? "Administrator" : "Pengguna"}
          </div>
        </div>
      </section>

      {/* Judul riwayat pendaftaran */}
      <h2 data-reveal className="mb-3 text-xl font-semibold">
        Riwayat pendaftaran
      </h2>

      {/* Daftar riwayat pendaftaran */}
      <div className="space-y-3">

        {/* Pesan ketika data sedang dimuat */}
        {regs.loading && (
          <p className="rounded-lg border border-line p-6 text-center text-sm text-thai-blue/60">
            Memuat riwayat pendaftaran...
          </p>
        )}

        {/* Menampilkan daftar pendaftaran jika data tersedia */}
        {!regs.loading &&
          !regs.error &&
          registrationList.length > 0 &&
          registrationList.map((r) => {
            // Memastikan data event tersedia
            if (!r.event) return null;

            // Memeriksa apakah tanggal event belum berlangsung
            const upcoming =
              new Date(r.event.event_date) >= new Date();

            return (
              <div
                key={r.id}
                data-reveal
                className="flex flex-col justify-between gap-3 rounded-lg border border-line bg-white p-4 sm:flex-row sm:items-center"
              >
                {/* Informasi event yang didaftarkan */}
                <div>
                  <div className="font-semibold">
                    {r.event.title ?? "Event tanpa judul"}

                    <span className="pill ml-1">
                      {r.event.category?.name ?? "Tanpa kategori"}
                    </span>
                  </div>

                  <div className="text-sm text-thai-blue/70">
                    {fmtDate(r.event.event_date)}, {r.event.location}
                  </div>

                  <div className="text-xs text-thai-blue/50">
                    Terdaftar {fmtDateTime(r.created_at)}
                  </div>
                </div>

                {/* Tombol pembatalan atau status selesai */}
                {upcoming ? (
                  <button
                    className="btn-ghost"
                    onClick={() => cancel(r)}
                  >
                    Batalkan
                  </button>
                ) : (
                  <span className="pill">Selesai</span>
                )}
              </div>
            );
          })}

        {/* Pesan jika belum memiliki pendaftaran */}
        {!regs.loading &&
          !regs.error &&
          regs.data &&
          registrationList.length === 0 && (
            <p className="rounded-lg border border-dashed border-line p-8 text-center text-sm text-thai-blue/60">
              Kamu belum mendaftar ke event apa pun.
              Buka halaman Event untuk mulai.
            </p>
          )}

        {/* Pesan jika terjadi kesalahan saat mengambil data */}
        {regs.error && (
          <p className="rounded-lg border border-line p-6 text-center text-sm text-thai-red">
            Gagal memuat riwayat pendaftaran: {regs.error}
          </p>
        )}
      </div>
    </div>
  );
}
