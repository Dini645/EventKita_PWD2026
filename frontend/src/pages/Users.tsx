import { useRef, useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import { PageHead } from "@/components/PageHead";
import { toast } from "@/components/Toast";
import { useReveal } from "@/components/useReveal";
import { api, errorText } from "@/lib/api";
import { fmtDateTime } from "@/lib/format";
import { useFetch } from "@/lib/hooks";
import type { Paginated, Role, User } from "@/lib/types";

export default function UsersPage() {
  const { user: me } = useAuth();
  const ref = useRef<HTMLDivElement>(null);
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const users = useFetch<Paginated<User>>(`users?page=${page}&q=${encodeURIComponent(q)}`);
  useReveal(ref, !users.loading);

  if (me && me.role !== "admin") return <p className="text-sm">Halaman ini khusus administrator.</p>;

  async function setRole(u: User, role: Role) {
    try { await api(`users/${u.id}`, { method: "PUT", body: { role } }); toast("Role diperbarui."); users.reload(); }
    catch (e) { toast(errorText(e), "err"); }
  }
  async function remove(u: User) {
    if (!confirm(`Hapus pengguna ${u.email}?`)) return;
    try { await api(`users/${u.id}`, { method: "DELETE" }); toast("Pengguna dihapus."); users.reload(); }
    catch (e) { toast(errorText(e), "err"); }
  }

  return (
    <div ref={ref}>
      <PageHead title="Pengguna" desc="Kelola akun dan peran pengguna EventKita." />
      <input data-reveal className="field mb-4 max-w-sm" placeholder="Cari nama atau email" aria-label="Cari pengguna" value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} />
      <div data-reveal className="overflow-x-auto rounded-lg border border-line bg-white">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="bg-thai-blue text-white"><tr>{["Nama", "Email", "Role", "Event diikuti", "Bergabung", ""].map((h) => <th key={h} className="px-4 py-2.5 font-medium">{h}</th>)}</tr></thead>
          <tbody className="divide-y divide-line">
            {users.data?.data.map((u) => (
              <tr key={u.id}>
                <td className="px-4 py-2.5 font-medium">{u.name}</td>
                <td className="px-4 py-2.5">{u.email}</td>
                <td className="px-4 py-2.5">
                  <select className="rounded border border-line bg-white px-2 py-1" aria-label={`Role ${u.name}`} value={u.role} disabled={u.id === me?.id} onChange={(e) => setRole(u, e.target.value as Role)}>
                    <option value="user">user</option><option value="admin">admin</option>
                  </select>
                </td>
                <td className="px-4 py-2.5">{u.registrations_count}</td>
                <td className="px-4 py-2.5 text-thai-blue/70">{fmtDateTime(u.created_at)}</td>
                <td className="px-4 py-2.5 text-right">{u.id !== me?.id && <button className="text-thai-red hover:underline" onClick={() => remove(u)}>Hapus</button>}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {users.loading && <p className="p-4 text-sm text-thai-blue/60">Memuat…</p>}
      </div>
      {users.data && users.data.last_page > 1 && (
        <div className="mt-4 flex items-center justify-center gap-3 text-sm">
          <button className="btn-ghost" disabled={page <= 1} onClick={() => setPage(page - 1)}>Sebelumnya</button>
          <span>{users.data.current_page} / {users.data.last_page}</span>
          <button className="btn-ghost" disabled={page >= users.data.last_page} onClick={() => setPage(page + 1)}>Berikutnya</button>
        </div>
      )}
    </div>
  );
}
