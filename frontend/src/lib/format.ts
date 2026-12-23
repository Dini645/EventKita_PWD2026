const tz = "Asia/Jakarta";
export const fmtDate = (s: string) => new Intl.DateTimeFormat("id-ID", { dateStyle: "full", timeZone: tz }).format(new Date(s));
export const fmtDateTime = (s: string) => new Intl.DateTimeFormat("id-ID", { dateStyle: "medium", timeStyle: "short", timeZone: tz }).format(new Date(s));
export const dayOf = (s: string) => new Intl.DateTimeFormat("id-ID", { day: "2-digit", timeZone: tz }).format(new Date(s));
export const monthOf = (s: string) => new Intl.DateTimeFormat("id-ID", { month: "short", timeZone: tz }).format(new Date(s));
export const timeOf = (s: string) => new Intl.DateTimeFormat("id-ID", { timeStyle: "short", timeZone: tz }).format(new Date(s));
// <input type="datetime-local"> <-> ISO
export const toLocalInput = (s: string) => { const d = new Date(s); const p = (n: number) => String(n).padStart(2, "0"); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`; };
