import { Link, useNavigate } from "react-router-dom";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap"; // pustaka animasi
import { errorText } from "@/lib/api";
import { BANDS } from "./Flag"; // data pita warna bendera
import { useAuth } from "./AuthProvider";

/** Satu komponen untuk halaman login dan register, dibedakan lewat prop `mode`. */
export function AuthForm({ mode }: { mode: "login" | "register" }) {
  const isLogin = mode === "login";
  const root = useRef<HTMLDivElement>(null); // area yang dianimasikan
  const nav = useNavigate();                 // untuk pindah halaman
  const { login, register } = useAuth();     // fungsi autentikasi

  // State isi form, pesan error, dan status sedang memproses
  const [f, setF] = useState({ name: "", email: "", password: "", password_confirmation: "" });
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // Momen utama: lima pita bendera membentang berurutan lalu judul muncul.
  useEffect(() => {
    // Lewati animasi jika pengguna memilih mengurangi gerakan di perangkatnya
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = gsap.context(() => {
      gsap.from("[data-band]", { scaleX: 0, transformOrigin: "left center", duration: 0.7, ease: "power3.out", stagger: 0.09 });
      gsap.from("[data-hero]", { y: 20, opacity: 0, duration: 0.6, delay: 0.55, ease: "power2.out" });
    }, root);
    return () => ctx.revert(); // bersihkan animasi saat komponen ditutup
  }, []);

  /** Dijalankan saat form dikirim. */
  async function submit(e: React.FormEvent) {
    e.preventDefault(); // cegah halaman memuat ulang
    setBusy(true); setErr(null);
    try {
      // Panggil login atau register sesuai mode, lalu pindah ke dashboard
      if (isLogin) await login(f.email, f.password); else await register(f);
      nav("/dashboard", { replace: true });
    } catch (e) { setErr(errorText(e)); setBusy(false); } // tampilkan pesan gagal
  }

  // Pembantu untuk memperbarui satu field form sesuai namanya
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement>) => setF({ ...f, [k]: e.target.value });

  return (
    <div ref={root} className="grid min-h-screen lg:grid-cols-[1.1fr_1fr]">
      {/* Bagian kiri: bendera dan judul aplikasi */}
      <div className="relative flex min-h-[220px] flex-col lg:min-h-screen">
        {BANDS.map((b, i) => <div key={i} data-band className={b.cls} style={{ flexGrow: b.grow }} />)}
        <div data-hero className="absolute inset-0 flex flex-col justify-center px-8 lg:px-16">
          <div className="rounded-md bg-thai-blue px-6 py-6 text-white shadow-xl lg:max-w-md">
            <div className="font-display text-5xl font-extrabold leading-none lg:text-6xl">EventKita</div>
            <p className="mt-3 text-sm text-white/75">Temukan, daftar, dan kelola event dalam satu tempat.</p>
          </div>
        </div>
      </div>

      {/* Bagian kanan: form login atau register */}
      <div className="flex items-center justify-center px-6 py-10">
        <form onSubmit={submit} className="w-full max-w-sm space-y-4">
          <div>
            <h1 className="text-3xl font-bold">{isLogin ? "Masuk" : "Buat akun"}</h1>
            <p className="mt-1 text-sm text-thai-blue/70">{isLogin ? "Gunakan email dan kata sandi akunmu." : "Daftar gratis untuk mengikuti event."}</p>
          </div>
          {/* Pesan error */}
          {err && <div role="alert" className="rounded-md border-l-4 border-thai-red bg-thai-red/5 px-3 py-2 text-sm text-thai-red-dark">{err}</div>}
          {/* Nama dan konfirmasi sandi hanya muncul saat register */}
          {!isLogin && <div><label className="label" htmlFor="name">Nama lengkap</label><input id="name" className="field" required value={f.name} onChange={set("name")} /></div>}
          <div><label className="label" htmlFor="email">Email</label><input id="email" type="email" className="field" required value={f.email} onChange={set("email")} /></div>
          <div><label className="label" htmlFor="password">Kata sandi</label><input id="password" type="password" className="field" required minLength={isLogin ? 1 : 8} value={f.password} onChange={set("password")} /></div>
          {!isLogin && <div><label className="label" htmlFor="pc">Ulangi kata sandi</label><input id="pc" type="password" className="field" required value={f.password_confirmation} onChange={set("password_confirmation")} /></div>}
          {/* Tombol dinonaktifkan selama proses agar tidak terkirim dua kali */}
          <button className="btn-red w-full" disabled={busy}>{busy ? "Memproses…" : isLogin ? "Masuk" : "Buat akun"}</button>
          <p className="text-center text-sm text-thai-blue/70">
            {isLogin ? "Belum punya akun?" : "Sudah punya akun?"}{" "}
            <Link to={isLogin ? "/register" : "/login"} className="font-semibold text-thai-red hover:underline">{isLogin ? "Buat akun" : "Masuk"}</Link>
          </p>
          {/* Info akun demo untuk pengujian */}
          {isLogin && <p className="rounded-md bg-thai-blue-soft px-3 py-2 text-xs text-thai-blue">Demo: admin@eventkita.test atau dini@eventkita.test, sandi <b>password123</b></p>}
        </form>
      </div>
    </div>
  );
}