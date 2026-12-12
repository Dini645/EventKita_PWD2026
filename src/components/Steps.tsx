"use client";
import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const langkah = [
  { j: "Buat akun", d: "Daftar akun dengan nama, email, dan kata sandi, lalu masuk." },
  { j: "Pilih event", d: "Cari dengan kata kunci atau kategori, lalu baca detail kegiatannya." },
  { j: "Daftar dan pantau", d: "Daftar dengan satu klik. Riwayat dan pembatalan ada di halaman Riwayat." },
];

export default function Steps() {
  const root = useRef<HTMLDivElement>(null);
  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.fromTo(".garis-isi", { scaleY: 0 }, { scaleY: 1, ease: "none", transformOrigin: "top",
        scrollTrigger: { trigger: root.current, start: "top 70%", end: "bottom 60%", scrub: true } });
    });
  }, { scope: root });

  return (
    <section className="max-w-5xl mx-auto px-4 py-16">
      <h2 className="text-3xl font-bold text-biru mb-8">Cara kerja EventKita</h2>
      <div ref={root} className="relative pl-12 space-y-10">
        <div className="absolute left-4 top-2 bottom-2 w-1 bg-garis rounded"><div className="garis-isi h-full bg-merah rounded" /></div>
        {langkah.map((l, i) => (
          <div key={l.j} className="relative">
            <span className="absolute -left-12 top-0 w-9 h-9 rounded-full bg-biru text-white font-display font-bold flex items-center justify-center">{i + 1}</span>
            <h3 className="text-xl font-bold">{l.j}</h3>
            <p className="text-redup max-w-md">{l.d}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
