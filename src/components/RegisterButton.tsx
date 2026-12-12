"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";

type Props = { eventId: string; registered: boolean; blocked: string | null; loggedIn: boolean; isAdmin: boolean };

export default function RegisterButton({ eventId, registered, blocked, loggedIn, isAdmin }: Props) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  if (!loggedIn) return <Link className="btn btn-merah w-full" href={`/login?next=${encodeURIComponent("/events/" + eventId)}`}>Masuk untuk mendaftar</Link>;
  if (isAdmin) return <p className="text-sm text-redup">Akun admin mengelola event dan tidak ikut mendaftar.</p>;

  async function aksi() {
    setBusy(true); setErr("");
    const r = await fetch(`/api/events/${eventId}/register`, { method: registered ? "DELETE" : "POST" });
    const d = await r.json().catch(() => ({}));
    setBusy(false);
    if (!r.ok) { setErr(d.error ?? "Terjadi kesalahan. Coba lagi."); return; }
    router.refresh();
  }

  return (
    <div>
      <motion.button whileTap={{ scale: 0.97 }} onClick={aksi} disabled={busy || (!registered && !!blocked)}
        className={`btn w-full ${registered ? "btn-garis" : "btn-merah"}`}>
        {busy ? "Memproses…" : registered ? "Batalkan pendaftaran" : blocked ?? "Daftar sekarang"}
      </motion.button>
      {err && <p role="alert" className="mt-2 text-sm text-merah">{err}</p>}
    </div>
  );
}
