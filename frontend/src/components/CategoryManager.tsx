import { useState } from "react";
import { api, errorText } from "@/lib/api";
import type { Category } from "@/lib/types";
import { Modal } from "./Modal";
import { toast } from "./Toast";

export function CategoryManager({ open, onClose, categories, onChange }: {
  open: boolean; onClose: () => void; categories: Category[]; onChange: () => void;
}) {
  const [name, setName] = useState("");

  async function add(e: React.FormEvent) {
    e.preventDefault();
    try { await api("categories", { method: "POST", body: { name } }); setName(""); toast("Kategori ditambahkan."); onChange(); }
    catch (e) { toast(errorText(e), "err"); }
  }
  async function remove(c: Category) {
    try { await api(`categories/${c.id}`, { method: "DELETE" }); toast("Kategori dihapus."); onChange(); }
    catch (e) { toast(errorText(e), "err"); }
  }

  return (
    <Modal open={open} onClose={onClose} title="Kelola kategori">
      <form onSubmit={add} className="mb-4 flex gap-2">
        <input className="field" placeholder="Nama kategori baru" required value={name} onChange={(e) => setName(e.target.value)} aria-label="Nama kategori" />
        <button className="btn-blue shrink-0">Tambah</button>
      </form>
      <ul className="divide-y divide-line">
        {categories.map((c) => (
          <li key={c.id} className="flex items-center justify-between py-2 text-sm">
            <span>{c.name} <span className="text-thai-blue/50">({c.events_count ?? 0} event)</span></span>
            <button className="text-thai-red hover:underline disabled:opacity-40" disabled={(c.events_count ?? 0) > 0} onClick={() => remove(c)}>Hapus</button>
          </li>
        ))}
      </ul>
    </Modal>
  );
}
