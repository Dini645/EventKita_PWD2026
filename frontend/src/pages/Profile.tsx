import { useRef } from "react";
import { useAuth } from "@/components/AuthProvider";
import { PageHead } from "@/components/PageHead";
import { toast } from "@/components/Toast";
import { useReveal } from "@/components/useReveal";
import { api, errorText } from "@/lib/api";
import { fmtDate, fmtDateTime } from "@/lib/format";
import { useFetch } from "@/lib/hooks";
import type { Registration } from "@/lib/types";

export default function ProfilePage() {
  const { user } = useAuth();
  const ref = useRef<HTMLDivElement>(null);
  const regs = useFetch<{ data: Registration[] }>("my/registrations");
  useReveal(ref, !regs.loading);

  async function cancel(r: Registration) {
    try { await api(`events/${r.event_id}/register`, { method: "DELETE" }); toast("Pendaftaran dibatalkan."); regs.reload(); }
    catch (e) { toast(errorText(e), "err"); }
  }

  return (
    <div ref={ref}>
      <PageHead title="Profil & riwayat" desc="Data akunmu dan semua event yang pernah kamu daftar." />
      <section data-reveal className="mb-8 grid gap-4 rounded-lg border border-line bg-white p-5 sm:grid-cols-3">
        <div><div className="text-xs text-thai-blue/60">Nama</div><div className="font-semibold">{user?.name}</div></div>
        <div><div className="text-xs text-thai-blue/60">Email</div><div className="font-semibold">{user?.email}</div></div>
        <div><div className="text-xs text-thai-blue/60">Peran</div><div className="font-semibold">{user?.role === "admin" ? "Administrator" : "Pengguna"}</div></div>
      </section>

      <h2 data-reveal className="mb-3 text-xl font-semibold">Riwayat pendaftaran</h2>
      <div className="space-y-3">
        {regs.data?.data.map((r) => {
          const upcoming = new Date(r.event.event_date) >= new Date();
          return (
            <div key={r.id} data-reveal className="flex flex-col justify-between gap-3 rounded-lg border border-line bg-white p-4 sm:flex-row sm:items-center">
              <div>
                <div className="font-semibold">{r.event.title} <span className="pill ml-1">{r.event.category?.name}</span></div>
                <div className="text-sm text-thai-blue/70">{fmtDate(r.event.event_date)}, {r.event.location}</div>
                <div className="text-xs text-thai-blue/50">Terdaftar {fmtDateTime(r.created_at)}</div>
              </div>
              {upcoming ? <button className="btn-ghost" onClick={() => cancel(r)}>Batalkan</button> : <span className="pill">Selesai</span>}
            </div>
          );
        })}
        {regs.data?.data.length === 0 && <p className="rounded-lg border border-dashed border-line p-8 text-center text-sm text-thai-blue/60">Kamu belum mendaftar ke event apa pun. Buka halaman Event untuk mulai.</p>}
      </div>
    </div>
  );
}
