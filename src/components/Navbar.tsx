import Link from "next/link";
import { getSession } from "@/lib/session";
import LogoutButton from "./LogoutButton";

export default async function Navbar() {
  const s = await getSession();
  const link = "px-2 py-1 rounded hover:bg-white/10";
  return (
    <header className="sticky top-0 z-40">
      <div className="bendera" />
      <div className="bg-biru text-white">
        <nav className="max-w-5xl mx-auto px-4 py-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
          <Link href="/" className="font-display text-xl font-bold mr-auto">Event<span className="text-[#ff8fa3]">Kita</span></Link>
          <Link href="/events" className={link}>Event</Link>
          {s?.role === "user" && <Link href="/riwayat" className={link}>Riwayat</Link>}
          {s?.role === "admin" && <Link href="/admin" className={link}>Kelola event</Link>}
          {s ? (
            <>
              <span className="bg-merah rounded-full px-3 py-0.5 text-xs font-bold">{s.role === "admin" ? "Admin" : "Pengguna"}</span>
              <span className="max-w-[10rem] truncate">{s.name}</span>
              <LogoutButton />
            </>
          ) : (
            <>
              <Link href="/login" className={link}>Masuk</Link>
              <Link href="/daftar-akun" className="btn btn-merah !py-1.5">Daftar akun</Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
