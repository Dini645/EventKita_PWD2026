import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

import { api } from "@/lib/api";
import { clearToken, getToken, setToken } from "@/lib/token";
import type { User } from "@/lib/types";

// Menampung data user dan fungsi autentikasi.
interface AuthResult {
  user: User;
  token: string;
}

// Menentukan data dan fungsi yang tersedia melalui AuthContext.
interface Ctx {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (data: Record<string, string>) => Promise<void>;
  logout: () => Promise<void>;
}

// Membuat context untuk membagikan status login ke seluruh aplikasi.
const AuthContext = createContext<Ctx>(null as unknown as Ctx);

// Hook agar komponen lain bisa menggunakan data autentikasi.
export const useAuth = () => useContext(AuthContext);

// Provider yang membungkus aplikasi untuk mengelola autentikasi.
export function AuthProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  // Menyimpan informasi user yang sedang login.
  const [user, setUser] = useState<User | null>(null);

  // Menandai proses pemeriksaan status login.
  const [loading, setLoading] = useState(!!getToken());

  // Memeriksa token ketika aplikasi pertama kali dibuka.
  useEffect(() => {
    // Jika token tidak tersedia, tidak perlu memeriksa user.
    if (!getToken()) return;

    // Meminta data user berdasarkan token yang tersimpan.
    api<{ user: User }>("auth/me")
      .then((r) => setUser(r.user))
      .catch(() => {
        // Jika token tidak valid, hapus token dari browser.
        clearToken();
      })
      .finally(() => {
        // Pemeriksaan autentikasi sudah selesai.
        setLoading(false);
      });
  }, []);

  // Menyimpan token dan data user setelah login atau register berhasil.
  const finish = (r: AuthResult) => {
    setToken(r.token);
    setUser(r.user);
  };

  // Proses login menggunakan email dan password.
  const login = useCallback(async (email: string, password: string) => {
    const result = await api<AuthResult>("auth/login", {
      method: "POST",
      body: { email, password },
      auth: false,
    });

    // Simpan hasil login.
    finish(result);
  }, []);

  // Proses pendaftaran akun baru.
  const register = useCallback(async (data: Record<string, string>) => {
    const result = await api<AuthResult>("auth/register", {
      method: "POST",
      body: data,
      auth: false,
    });

    // Simpan token dan data user setelah pendaftaran.
    finish(result);
  }, []);

  // Proses logout atau keluar dari akun.
  const logout = useCallback(async () => {
    // Mengirim permintaan logout ke backend Laravel.
    // Jika gagal, proses logout di browser tetap dilanjutkan.
    await api("auth/logout", { method: "POST" }).catch(() => null);

    // Menghapus token yang tersimpan di browser.
    clearToken();

    // Menghapus data user dari state aplikasi.
    setUser(null);

    // Mengarahkan kembali ke halaman login.
    // BASE_URL mengikuti konfigurasi Vite, yaitu /eventkita/.
    window.location.href = `${import.meta.env.BASE_URL}login`;
  }, []);

  // Membagikan data user dan fungsi autentikasi ke seluruh komponen.
  return (
    <AuthContext.Provider
      value={{ user, loading, login, register, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}
