const TZ = "Asia/Jakarta";
const f = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("id-ID", { timeZone: TZ, ...o });

export const formatTanggal = (d: string | Date) => f({ dateStyle: "long" }).format(new Date(d));
export const formatWaktu = (d: string | Date) => f({ hour: "2-digit", minute: "2-digit", hour12: false }).format(new Date(d)).replace(".", ":") + " WIB";
export const hariAngka = (d: string | Date) => f({ day: "numeric" }).format(new Date(d));
export const bulanSingkat = (d: string | Date) => f({ month: "short" }).format(new Date(d));
/** Nilai untuk input datetime-local (WIB). */
export const keInputWaktu = (d: string | Date) => new Date(new Date(d).getTime() + 7 * 3600e3).toISOString().slice(0, 16);
/** Nilai input datetime-local (WIB) menjadi ISO UTC. */
export const dariInputWaktu = (v: string) => new Date(v + ":00+07:00").toISOString();
