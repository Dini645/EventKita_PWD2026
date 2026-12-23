import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "./AuthProvider";
import { LenisProvider } from "./LenisProvider";
import { Sidebar } from "./Sidebar";
import { ToastHost } from "./Toast";
import { getToken } from "@/lib/token";

/** Layout halaman yang butuh login. */
export function AppLayout() {
  const { loading } = useAuth();
  if (!getToken()) return <Navigate to="/login" replace />;
  if (loading) return <div className="grid min-h-screen place-items-center text-sm text-thai-blue/60">Memuat…</div>;
  return (
    <LenisProvider>
      <div className="min-h-screen lg:flex">
        <Sidebar />
        <main className="min-w-0 flex-1 px-4 py-6 sm:px-8 lg:py-10">
          <div className="mx-auto max-w-5xl"><Outlet /></div>
        </main>
      </div>
      <ToastHost />
    </LenisProvider>
  );
}

/** Halaman login/register: tamu saja. */
export function GuestLayout() {
  if (getToken()) return <Navigate to="/dashboard" replace />;
  return <Outlet />;
}

export function AdminOnly({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  if (!user) return null;
  if (user.role !== "admin") return <p className="rounded-md border-l-4 border-thai-red bg-white p-4 text-sm">Halaman ini khusus administrator.</p>;
  return <>{children}</>;
}
