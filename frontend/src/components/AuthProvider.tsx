import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { api } from "@/lib/api";
import { clearToken, getToken, setToken } from "@/lib/token";
import type { User } from "@/lib/types";

interface AuthResult { user: User; token: string }
interface Ctx {
  user: User | null; loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (data: Record<string, string>) => Promise<void>;
  logout: () => Promise<void>;
}
const AuthContext = createContext<Ctx>(null as unknown as Ctx);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(!!getToken());

  useEffect(() => {
    if (!getToken()) return;
    api<{ user: User }>("auth/me").then((r) => setUser(r.user)).catch(() => clearToken()).finally(() => setLoading(false));
  }, []);

  const finish = (r: AuthResult) => { setToken(r.token); setUser(r.user); };
  const login = useCallback(async (email: string, password: string) => {
    finish(await api<AuthResult>("auth/login", { method: "POST", body: { email, password }, auth: false }));
  }, []);
  const register = useCallback(async (data: Record<string, string>) => {
    finish(await api<AuthResult>("auth/register", { method: "POST", body: data, auth: false }));
  }, []);
  const logout = useCallback(async () => {
    await api("auth/logout", { method: "POST" }).catch(() => null);
    clearToken(); setUser(null); window.location.href = "/login";
  }, []);

  return <AuthContext.Provider value={{ user, loading, login, register, logout }}>{children}</AuthContext.Provider>;
}
