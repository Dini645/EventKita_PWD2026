import { AnimatePresence, motion } from "motion/react";
import { useEffect } from "react";

export function Modal({ open, onClose, title, children, wide }: {
  open: boolean; onClose: () => void; title: string; children: React.ReactNode; wide?: boolean;
}) {
  useEffect(() => {
    if (!open) return;
    const h = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-thai-blue-deep/60 p-4"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={onClose}>
          <motion.div role="dialog" aria-modal="true" aria-label={title} onMouseDown={(e) => e.stopPropagation()}
            initial={{ y: 24, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 24, opacity: 0 }}
            className={`my-8 w-full ${wide ? "max-w-2xl" : "max-w-md"} overflow-hidden rounded-lg bg-white shadow-xl`}>
            <div className="h-1.5 bg-thai-red" />
            <div className="flex items-center justify-between border-b border-line px-5 py-3">
              <h2 className="text-lg font-semibold">{title}</h2>
              <button onClick={onClose} className="rounded p-1 text-thai-blue/60 hover:bg-thai-blue-soft" aria-label="Tutup">✕</button>
            </div>
            <div className="p-5">{children}</div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
