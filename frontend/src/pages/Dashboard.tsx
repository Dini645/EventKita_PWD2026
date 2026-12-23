
import { Link } from "react-router-dom";
import { useRef } from "react";
import { useAuth } from "@/components/AuthProvider";
import { EventRow } from "@/components/EventRow";
import { PageHead } from "@/components/PageHead";
import { useReveal } from "@/components/useReveal";
import { useFetch } from "@/lib/hooks";
import type { EventItem, Paginated } from "@/lib/types";

// Mendefinisikan tipe data statistik yang diterima dari backend.
// Properti stats berisi pasangan nama statistik dan jumlah datanya.
type Stats = {
  role: string;
  stats: Record<string, number>;
};

// Mengubah nama variabel statistik dari backend menjadi label
// yang lebih mudah dipahami ketika ditampilkan di dashboard.
const LABELS: Record<string, string> = {
  users: "Pengguna",
  events: "Total Event",
  registrations: "Pendaftaran",
  upcoming_open: "Event Akan Datang",
  my_registrations: "Event yang Kamu Ikuti",
};

export default function Dashboard() {
  // Mengambil informasi pengguna yang sedang login,
  // seperti nama dan role pengguna (admin atau user).
  const { user } = useAuth();

  // Membuat referensi elemen HTML untuk kebutuhan animasi
  // ketika bagian dashboard mulai ditampilkan.
  const ref = useRef<HTMLDivElement>(null);

  // Mengambil data statistik dashboard dari API backend.
  const stats = useFetch<Stats>("dashboard");

  // Mengambil maksimal 4 data event yang masih dibuka
  // untuk ditampilkan pada halaman dashboard.
  const events = useFetch<Paginated<EventItem>>(
    "events?status=open&per_page=4"
  );

  // Menjalankan animasi ketika proses pengambilan data
  // statistik dan daftar event sudah selesai dimuat.
  useReveal(
    ref,
    !stats.loading && !events.loading
  );

  // Mengambil data statistik dari backend.
  // Jika data belum tersedia, digunakan object kosong
  // agar proses penampilan data tidak mengalami error.
  const statistics = stats.data?.stats ?? {};

  // Memastikan data event berbentuk array sebelum ditampilkan.
  // Jika data tidak tersedia atau formatnya tidak sesuai,
  // maka digunakan array kosong.
  const eventList = Array.isArray(events.data?.data)
    ? events.data.data
    : [];

  return (
    // Elemen utama yang menjadi pembungkus seluruh halaman dashboard.
    <div ref={ref}>

      {/* Menampilkan judul dashboard berdasarkan nama pengguna.
          Jika nama tidak tersedia, akan ditampilkan "Pengguna".
          Deskripsi juga menyesuaikan role admin atau user. */}
      <PageHead
        title={`Halo, ${user?.name?.split(" ")[0] ?? "Pengguna"}`}
        desc={
          user?.role === "admin"
            ? "Ringkasan aktivitas seluruh sistem."
            : "Lihat event terdekat dan pantau pendaftaranmu."
        }
      />

      {/* Bagian statistik dashboard untuk menampilkan
          jumlah pengguna, event, pendaftaran, dan data lainnya. */}
      <section
        data-reveal
        className="mb-8 grid grid-cols-2 divide-x divide-line overflow-hidden rounded-lg border border-line bg-white md:grid-cols-4"
      >
        {/* Mengambil setiap data statistik dan menampilkannya
            dalam bentuk kartu berdasarkan nama dan jumlahnya. */}
        {Object.entries(statistics).map(([key, value]) => (
          <div key={key} className="px-5 py-4">

            {/* Menampilkan jumlah dari setiap statistik. */}
            <div className="font-display text-4xl font-bold text-thai-red">
              {value ?? 0}
            </div>

            {/* Menampilkan label statistik sesuai nama variabel.
                Jika label tidak ditemukan, nama variabel tetap ditampilkan. */}
            <div className="mt-1 text-sm text-thai-blue/70">
              {LABELS[key] ?? key}
            </div>
          </div>
        ))}

        {/* Menampilkan pesan ketika data statistik
            masih dalam proses pengambilan dari backend. */}
        {stats.loading && (
          <div className="col-span-full px-5 py-6 text-sm text-thai-blue/60">
            Memuat statistik...
          </div>
        )}

        {/* Menampilkan pesan error apabila data statistik
            gagal diambil dari backend. */}
        {stats.error && (
          <div className="col-span-full px-5 py-6 text-sm text-thai-red">
            Gagal memuat statistik: {stats.error}
          </div>
        )}
      </section>

      {/* Bagian judul event terdekat dan tautan
          untuk membuka halaman yang menampilkan semua event. */}
      <div
        data-reveal
        className="mb-3 flex items-center justify-between"
      >
        <h2 className="text-xl font-semibold">
          Event Terdekat
        </h2>

        {/* Mengarahkan pengguna ke halaman daftar seluruh event. */}
        <Link
          to="/events"
          className="text-sm font-semibold text-thai-red hover:underline"
        >
          Lihat Semua Event
        </Link>
      </div>

      {/* Bagian untuk menampilkan daftar event yang tersedia. */}
      <div className="space-y-3">

        {/* Menampilkan informasi ketika daftar event
            masih sedang dimuat dari backend. */}
        {events.loading && (
          <p className="rounded-lg border border-line p-6 text-center text-sm text-thai-blue/60">
            Memuat daftar event...
          </p>
        )}

        {/* Menampilkan setiap event apabila data berhasil dimuat,
            tidak terdapat error, dan jumlah event lebih dari nol.
            Komponen EventRow digunakan untuk menampilkan informasi event. */}
        {!events.loading &&
          !events.error &&
          eventList.length > 0 &&
          eventList.map((event) => (
            <EventRow
              key={event.id}
              ev={event}
              onChange={events.reload}
            />
          ))}

        {/* Menampilkan pesan apabila tidak ada event yang sedang dibuka
            setelah proses pengambilan data selesai. */}
        {!events.loading &&
          !events.error &&
          events.data &&
          eventList.length === 0 && (
            <p className="rounded-lg border border-dashed border-line p-8 text-center text-sm text-thai-blue/60">
              Belum ada event yang dibuka.
            </p>
          )}

        {/* Menampilkan pesan apabila terjadi kesalahan
            ketika mengambil daftar event dari backend. */}
        {events.error && (
          <p className="rounded-lg border border-line p-6 text-center text-sm text-thai-red">
            Gagal memuat event: {events.error}
          </p>
        )}
      </div>
    </div>
  );
}
