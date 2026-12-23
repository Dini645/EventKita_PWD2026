import { useRef, useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import { PageHead } from "@/components/PageHead";
import { useReveal } from "@/components/useReveal";
import { fmtDateTime } from "@/lib/format";
import { useFetch } from "@/lib/hooks";
import type { ActivityLog, Paginated } from "@/lib/types";

export default function ActivityPage() {
  const { user } = useAuth();
  const ref = useRef<HTMLDivElement>(null);
  const [page, setPage] = useState(1);
  const logs = useFetch<Paginated<ActivityLog>>(`activity-logs?page=${page}`);
  useReveal(ref, !logs.loading);

  if (user && user.role !== "admin") return <p className="text-sm">Halaman ini khusus administrator.</p>;

  return (
    <div ref={ref}>
      <PageHead title="Log aktivitas" desc="Riwayat login, pendaftaran, dan perubahan data di sistem." />
      <div data-reveal className="overflow-x-auto rounded-lg border border-line bg-white">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="bg-thai-blue text-white"><tr>{["Waktu", "Pengguna", "Aksi", "Keterangan", "IP"].map((h) => <th key={h} className="px-4 py-2.5 font-medium">{h}</th>)}</tr></thead>
          <tbody className="divide-y divide-line">
            {logs.data?.data.map((l) => (
              <tr key={l.id}>
                <td className="whitespace-nowrap px-4 py-2.5 text-thai-blue/70">{fmtDateTime(l.created_at)}</td>
                <td className="px-4 py-2.5">{l.user?.name ?? "-"}</td>
                <td className="px-4 py-2.5"><span className={`pill ${l.action.includes("failed") ? "bg-thai-red/10 text-thai-red-dark" : ""}`}>{l.action}</span></td>
                <td className="px-4 py-2.5">{l.description}</td>
                <td className="px-4 py-2.5 text-thai-blue/70">{l.ip_address}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {logs.loading && <p className="p-4 text-sm text-thai-blue/60">Memuat…</p>}
      </div>
      {logs.data && logs.data.last_page > 1 && (
        <div className="mt-4 flex items-center justify-center gap-3 text-sm">
          <button className="btn-ghost" disabled={page <= 1} onClick={() => setPage(page - 1)}>Sebelumnya</button>
          <span>{logs.data.current_page} / {logs.data.last_page}</span>
          <button className="btn-ghost" disabled={page >= logs.data.last_page} onClick={() => setPage(page + 1)}>Berikutnya</button>
        </div>
      )}
    </div>
  );
}
