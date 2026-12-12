"use client";
import { useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import TicketCard from "./TicketCard";
import type { EventItem } from "@/lib/events";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export default function Hero({ events }: { events: EventItem[] }) {
  const root = useRef<HTMLElement>(null);
  const kata = "Temukan event, daftar dalam satu ketukan.".split(" ");

  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.from(".kata", { yPercent: 110, duration: 0.9, ease: "power4.out", stagger: 0.07 });
     gsap.to(".tiket-kolom", {
     yPercent: -6, ease: "none",
     scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true },
    });
    });
  }, { scope: root });

  return (
    <section ref={root} className="max-w-5xl mx-auto px-4 pt-14 pb-20 grid md:grid-cols-2 gap-10 items-center">
      <div>
        <h1 className="text-5xl md:text-6xl font-extrabold leading-[1.02] text-biru">
          {kata.map((k, i) => (
            <span key={i} className="inline-block overflow-hidden align-bottom mr-[.25em]"><span className="kata inline-block">{k}</span></span>
          ))}
        </h1>
        <p className="mt-5 text-lg text-redup max-w-md">EventKita memudahkan Anda mencari kegiatan yang sesuai minat, mendaftar secara online, dan memantau riwayat pendaftaran di satu tempat.</p>
        <div className="mt-7 flex flex-wrap gap-3">
          <Link href="/events" className="btn btn-merah">Lihat event</Link>
          <Link href="/daftar-akun" className="btn btn-garis">Buat akun</Link>
        </div>
      </div>
        <div className="tiket-kolom space-y-4">
          {events.map((e) => (
          <TicketCard key={e.id} e={e} />
       ))}
    </div>
    </section>
  );
}
