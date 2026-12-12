"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";

type Props = { mode: "login" | "register"; defaultEmail?: string; defaultRole?: "user" | "admin"; notice?: string; next?: string };

export default function AuthForm({ mode, defaultEmail = "", defaultRole = "user", notice, next }: Props) {
  const router = useRouter();
  const [role, setRole] = useState<"user" | "admin">(defaultRole);
  const [f, setF] = useState({ name: "", email: defaultEmail, password: "", confirm: "", adminCode: "" });
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const reg = mode === "register";
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement>) => setF({ ...f, [k]: e.target.value });

  async function kirim(e: React.FormEvent) {
    e.preventDefault(); setErr("");
    if (!f.email.trim() || !f.password || (reg && (!f.name.trim() || !f.confirm))) return setErr("Semua kolom wajib diisi.");
    if (reg && f.password.length < 6) return setErr("Kata sandi minimal 6 karakter.");
    if (reg && f.password !== f.confirm) return setErr("Ulangi kata sandi tidak sama.");
    setBusy(true);
    const r = await fetch(`/api/auth/${mode}`, { method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: f.name, email: f.email, password: f.password, role, adminCode: f.adminCode }) });
    const d = await r.json().catch(() => ({}));
    setBusy(false);
    if (!r.ok) return setErr(d.error ?? "Terjadi kesalahan. Coba lagi.");
    if (reg) return router.push(`/login?baru=1&email=${encodeURIComponent(f.email)}&role=${role}`);
    const tujuan = next && next.startsWith("/") && !next.startsWith("//") ? next : role === "admin" ? "/admin" : "/events";
    router.push(tujuan); router.refresh();
  }

  return (
    <div className="max-w-md mx-auto px-4 py-12">
      <form onSubmit={kirim} className="kartu p-6" noValidate>
        <h1 className="text-2xl font-bold text-biru">{reg ? "Daftar akun" : "Masuk ke EventKita"}</h1>
        <p className="text-sm text-redup mt-1">{reg ? "Buat akun dulu, lalu masuk dengan akun tersebut." : "Masuk untuk mendaftar atau mengelola event."}</p>
        <div className="flex bg-biru-muda rounded-lg p-1 mt-5" role="tablist">
          {(["user", "admin"] as const).map((r) => (
            <button type="button" key={r} role="tab" aria-selected={role === r} onClick={() => { setRole(r); setErr(""); }}
              className={`relative flex-1 py-2 text-sm font-semibold rounded-md ${role === r ? "text-white" : "text-redup"}`}>
              {role === r && <motion.span layoutId="peran" className="absolute inset-0 rounded-md bg-biru" transition={{ type: "spring", stiffness: 400, damping: 32 }} />}
              <span className="relative">{r === "user" ? "Pengguna" : "Admin"}</span>
            </button>
          ))}
        </div>
        {reg && <><label className="label" htmlFor="name">Nama</label><input id="name" className="input" autoComplete="name" value={f.name} onChange={set("name")} /></>}
        <label className="label" htmlFor="email">Email</label>
        <input id="email" type="email" className="input" autoComplete="username" value={f.email} onChange={set("email")} />
        <label className="label" htmlFor="password">Kata sandi{reg && " (minimal 6 karakter)"}</label>
        <input id="password" type="password" className="input" autoComplete={reg ? "new-password" : "current-password"} value={f.password} onChange={set("password")} />
        {reg && <><label className="label" htmlFor="confirm">Ulangi kata sandi</label><input id="confirm" type="password" className="input" autoComplete="new-password" value={f.confirm} onChange={set("confirm")} /></>}
        {reg && role === "admin" && <><label className="label" htmlFor="adminCode">Kode admin</label><input id="adminCode" className="input" value={f.adminCode} onChange={set("adminCode")} /></>}
        {notice && !err && <p className="mt-4 text-sm bg-biru-muda border-l-4 border-biru rounded px-3 py-2">{notice}</p>}
        <p role="alert" className="text-sm text-merah mt-3 min-h-5">{err}</p>
        <button disabled={busy} className={`btn w-full mt-2 ${role === "admin" ? "btn-biru" : "btn-merah"}`}>
          {busy ? "Memproses…" : reg ? `Daftar sebagai ${role === "admin" ? "Admin" : "Pengguna"}` : `Masuk sebagai ${role === "admin" ? "Admin" : "Pengguna"}`}
        </button>
        <p className="text-sm text-redup mt-5 pt-4 border-t border-dashed border-garis">
          {reg ? <>Sudah punya akun? <Link className="text-merah font-semibold underline" href="/login">Masuk</Link></> : <>Belum punya akun? <Link className="text-merah font-semibold underline" href="/daftar-akun">Daftar akun</Link></>}
        </p>
      </form>
    </div>
  );
}
