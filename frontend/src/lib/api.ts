import { clearToken, getToken } from "./token"; // fungsi ambil & hapus token di browser

// Alamat backend: dari environment variable, atau localhost jika belum diatur
const BASE = import.meta.env.VITE_API_URL || "http://localhost:8000/api";

/** Error khusus API: menyimpan pesan, kode status, dan detail validasi. */
export class ApiError extends Error {
  constructor(message: string, public status: number, public errors?: Record<string, string[]>) { super(message); }
}

/** Pemanggilan REST API dengan async/await. Menangani 401 (sesi habis) dan server mati. */
export async function api<T = unknown>(path: string, opts: { method?: string; body?: unknown; auth?: boolean } = {}): Promise<T> {
  const token = getToken();
  let res: Response;
  try {
    // Kirim permintaan; garis miring di awal path dibuang agar URL tidak dobel
    res = await fetch(`${BASE}/${path.replace(/^\//, "")}`, {
      method: opts.method ?? "GET", // default GET
      headers: {
        Accept: "application/json",
        // Content-Type hanya dikirim kalau ada data
        ...(opts.body ? { "Content-Type": "application/json" } : {}),
        // Sertakan token kalau ada, kecuali auth sengaja dimatikan
        ...(token && opts.auth !== false ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: opts.body ? JSON.stringify(opts.body) : undefined, // ubah objek jadi JSON
    });
  } catch {
    // fetch gagal total, misalnya server mati atau tidak ada jaringan
    throw new ApiError("Server API tidak dapat dihubungi. Pastikan backend berjalan.", 0);
  }

  // Baca respons JSON; kalau kosong atau bukan JSON, pakai objek kosong
  const data = await res.json().catch(() => ({}));

  // Sesi habis: hapus token dan kembali ke halaman login
 if (res.status === 401 && token) {
  clearToken();
  window.location.href = `${import.meta.env.BASE_URL}login`; 
}
  // Status selain 2xx dianggap error
  if (!res.ok) throw new ApiError(data.message ?? `Terjadi kesalahan (${res.status}).`, res.status, data.errors);
  return data as T;
}

/** Mengubah error menjadi teks yang siap ditampilkan ke user. */
export function errorText(e: unknown): string {
  if (e instanceof ApiError) {
    // Utamakan pesan validasi pertama, kalau tidak ada pakai pesan umum
    const first = e.errors ? Object.values(e.errors)[0]?.[0] : null;
    return first ?? e.message;
  }
  return e instanceof Error ? e.message : "Terjadi kesalahan.";
}