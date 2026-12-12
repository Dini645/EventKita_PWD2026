import type { Metadata } from "next";
import "@fontsource-variable/bricolage-grotesque";
import "@fontsource-variable/instrument-sans";
import "./globals.css";
import Navbar from "@/components/Navbar";
import SmoothScroll from "@/components/SmoothScroll";

export const metadata: Metadata = {
  title: "EventKita",
  description: "Cari, daftar, dan kelola event dalam satu aplikasi web.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body className="min-h-screen flex flex-col">
        <SmoothScroll />
        <Navbar />
        <main className="flex-1">{children}</main>
        <footer>
          <div className="bendera" />
          <p className="bg-biru text-white/80 text-sm text-center py-4 px-4">EventKita – Sistem Informasi Pengelolaan dan Pendaftaran Event. Pemrograman Web Dinamis 2026.</p>
        </footer>
      </body>
    </html>
  );
}
