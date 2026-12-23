import { clearToken, getToken } from "./token";

const BASE = (import.meta.env.VITE_API_URL as string | undefined) ?? "http://localhost:8000/api";

export class ApiError extends Error {
  constructor(message: string, public status: number, public errors?: Record<string, string[]>) { super(message); }
}

/** Pemanggilan REST API dengan async/await. Menangani 401 (sesi habis) dan server mati. */
export async function api<T = unknown>(path: string, opts: { method?: string; body?: unknown; auth?: boolean } = {}): Promise<T> {
  const token = getToken();
  let res: Response;
  try {
    res = await fetch(`${BASE}/${path.replace(/^\//, "")}`, {
      method: opts.method ?? "GET",
      headers: {
        Accept: "application/json",
        ...(opts.body ? { "Content-Type": "application/json" } : {}),
        ...(token && opts.auth !== false ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: opts.body ? JSON.stringify(opts.body) : undefined,
    });
  } catch {
    throw new ApiError("Server API tidak dapat dihubungi. Pastikan backend berjalan.", 0);
  }

  const data = await res.json().catch(() => ({}));
  if (res.status === 401 && token) { clearToken(); window.location.href = "/login"; }
  if (!res.ok) throw new ApiError(data.message ?? `Terjadi kesalahan (${res.status}).`, res.status, data.errors);
  return data as T;
}

export function errorText(e: unknown): string {
  if (e instanceof ApiError) {
    const first = e.errors ? Object.values(e.errors)[0]?.[0] : null;
    return first ?? e.message;
  }
  return e instanceof Error ? e.message : "Terjadi kesalahan.";
}
