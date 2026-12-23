import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";

type T = { id: number; msg: string; type: "ok" | "err" };
let n = 0;

export function toast(msg: string, type: "ok" | "err" = "ok") {
  window.dispatchEvent(new CustomEvent("ek-toast", { detail: { id: ++n, msg, type } }));
}

export function ToastHost() {
  const [items, setItems] = useState<T[]>([]);
  useEffect(() => {
    const h = (e: Event) => {
      const t = (e as CustomEvent<T>).detail;
      setItems((s) => [...s, t]);
      setTimeout(() => setItems((s) => s.filter((x) => x.id !== t.id)), 3500);
    };
    window.addEventListener("ek-toast", h);
    return () => window.removeEventListener("ek-toast", h);
  }, []);

  return (
    <div className="fixed bottom-4 right-4 z-[60] flex flex-col gap-2" role="status" aria-live="polite">
      <AnimatePresence>
        {items.map((t) => (
          <motion.div key={t.id} initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 40 }}
            className={`max-w-sm rounded-md border-l-4 bg-white px-4 py-3 text-sm shadow-lg ${t.type === "ok" ? "border-thai-blue" : "border-thai-red"}`}>
            {t.msg}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
