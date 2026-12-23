import { Link, useLocation } from "react-router-dom";
import { useState } from "react";
import { useAuth } from "./AuthProvider";
import { FlagStripe } from "./Flag";

const NAV = [
  { href: "/dashboard", label: "Dashboard", admin: false },
  { href: "/events", label: "Event", admin: false },
  { href: "/profile", label: "Profil & Riwayat", admin: false },
  { href: "/users", label: "Pengguna", admin: true },
  { href: "/activity", label: "Log Aktivitas", admin: true },
];

export function Sidebar() {
  const path = useLocation().pathname;
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const items = NAV.filter((n) => !n.admin || user?.role === "admin");

  return (
    <>
      <header className="sticky top-0 z-30 flex items-center justify-between bg-thai-blue px-4 py-3 text-white lg:hidden">
        <span className="font-display text-xl font-bold">EventKita</span>
        <button onClick={() => setOpen(!open)} className="rounded px-2 py-1 hover:bg-white/10" aria-label="Menu">{open ? "✕" : "☰"}</button>
      </header>
      <aside className={`${open ? "block" : "hidden"} fixed inset-x-0 top-[52px] z-20 bg-thai-blue text-white lg:sticky lg:top-0 lg:block lg:h-screen lg:w-64 lg:shrink-0 lg:inset-auto`}>
        <div className="flex h-full flex-col">
          <div className="hidden px-6 pb-6 pt-8 lg:block">
            <div className="font-display text-3xl font-extrabold leading-none">Event<span className="text-white/60">Kita</span></div>
            <div className="mt-1 text-xs text-white/60">Kelola dan ikuti event kampus</div>
          </div>
          <nav className="flex-1 space-y-1 px-3 py-3 lg:py-0">
            {items.map((n) => {
              const active = path.startsWith(n.href);
              return (
                <Link key={n.href} to={n.href} onClick={() => setOpen(false)}
                  className={`flex items-center rounded-md border-l-4 px-3 py-2.5 text-sm font-medium transition-colors ${active ? "border-thai-red bg-white/10" : "border-transparent text-white/75 hover:bg-white/5"}`}>
                  {n.label}
                </Link>
              );
            })}
          </nav>
          <div className="border-t border-white/10 p-4">
            <div className="truncate text-sm font-semibold">{user?.name ?? "…"}</div>
            <div className="truncate text-xs text-white/60">{user?.email}</div>
            <div className="mt-1 text-xs text-white/60">{user?.role === "admin" ? "Administrator" : "Pengguna"}</div>
            <button onClick={logout} className="mt-3 w-full rounded-md bg-thai-red px-3 py-2 text-sm font-semibold hover:bg-thai-red-dark">Keluar</button>
          </div>
          <FlagStripe className="h-3" />
        </div>
      </aside>
    </>
  );
}
