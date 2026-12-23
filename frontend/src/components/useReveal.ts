import { RefObject, useLayoutEffect } from "react";
import gsap from "gsap";

// Satu momen masuk per halaman: elemen [data-reveal] naik berurutan saat data siap.
export function useReveal(ref: RefObject<HTMLElement | null>, ready: boolean) {
  useLayoutEffect(() => {
    if (!ready || !ref.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = gsap.context(() => {
      gsap.from("[data-reveal]", { y: 18, opacity: 0, duration: 0.5, ease: "power2.out", stagger: 0.06, clearProps: "all" });
    }, ref);
    return () => ctx.revert();
  }, [ready, ref]);
}
