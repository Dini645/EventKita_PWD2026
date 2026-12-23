import { useState } from "react";
import { api, errorText } from "@/lib/api";
import { dayOf, monthOf, timeOf } from "@/lib/format";
import type { EventItem } from "@/lib/types";
import { useAuth } from "./AuthProvider";
import { toast } from "./Toast";

const STATUS = { open: "Dibuka", closed: "Ditutup", cancelled: "Dibatalkan" } as const;

export function EventRow({ ev, onChange, onEdit, onDelete }: {
  ev: EventItem; onChange: () => void; onEdit?: (e: EventItem) => void; onDelete?: (e: EventItem) => void;
}) {
  const { user } = useAuth();
  const [busy, setBusy] = useState(false);
  const pct = Math.min(100, Math.round((ev.registrations_count / ev.quota) * 100));
  const full = ev.remaining === 0;
  const past = new Date(ev.event_date) < new Date();
  const canRegister = ev.status === "open" && !full && !past;

  async function act(register: boolean) {
    setBusy(true);
    try {
      await api(`events/${ev.id}/register`, { method: register ? "POST" : "DELETE" });
      toast(register ? `Berhasil mendaftar: ${ev.title}` : "Pendaftaran dibatalkan.");
      onChange();
    } catch (e) { toast(errorText(e), "err"); }
    finally { setBusy(false); }
  }

  return (
    <article data-reveal className="flex flex-col gap-4 rounded-lg border border-line bg-white p-4 sm:flex-row sm:items-center">
      <div className="flex w-16 shrink-0 flex-col items-center overflow-hidden rounded-md bg-thai-blue py-2 text-white">
        <span className="font-display text-2xl font-bold leading-none">{dayOf(ev.event_date)}</span>
        <span className="text-xs text-white/70">{monthOf(ev.event_date)}</span>
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="text-lg font-semibold leading-tight">{ev.title}</h3>
          <span className="pill">{ev.category?.name}</span>
          {ev.status !== "open" && <span className="pill bg-thai-red/10 text-thai-red-dark">{STATUS[ev.status]}</span>}
        </div>
        <p className="mt-1 line-clamp-2 text-sm text-thai-blue/70">{ev.description}</p>
        <p className="mt-1 text-xs text-thai-blue/60">{timeOf(ev.event_date)} WIB, {ev.location}</p>
        <div className="mt-2 flex items-center gap-2" title={`${ev.registrations_count} dari ${ev.quota} kursi terisi`}>
          <div className="h-1.5 w-32 overflow-hidden rounded-full bg-thai-blue-soft">
            <div className={`h-full ${full ? "bg-thai-red" : "bg-thai-blue"}`} style={{ width: `${pct}%` }} />
          </div>
          <span className="text-xs text-thai-blue/70">{full ? "Kuota penuh" : `${ev.remaining} kursi tersisa`}</span>
        </div>
      </div>

      <div className="flex shrink-0 flex-wrap gap-2 sm:flex-col">
        {user?.role === "user" && (ev.is_registered
          ? <button className="btn-ghost" disabled={busy} onClick={() => act(false)}>Batalkan</button>
          : <button className="btn-red" disabled={busy || !canRegister} onClick={() => act(true)}>{canRegister ? "Daftar" : "Tidak tersedia"}</button>)}
        {user?.role === "admin" && (
          <>
            <button className="btn-ghost" onClick={() => onEdit?.(ev)}>Ubah</button>
            <button className="btn-ghost text-thai-red" onClick={() => onDelete?.(ev)}>Hapus</button>
          </>
        )}
      </div>
    </article>
  );
}
