import { Link, Navigate, Route, Routes } from "react-router-dom";
import { AdminOnly, AppLayout, GuestLayout } from "@/components/Layouts";
import { Login, Register } from "@/pages/Auth";
import Activity from "@/pages/Activity";
import Dashboard from "@/pages/Dashboard";
import EventsPage from "@/pages/Events";
import Profile from "@/pages/Profile";
import Users from "@/pages/Users";

const NotFound = () => (
  <div className="grid min-h-screen place-items-center px-6 text-center">
    <div>
      <div className="font-display text-7xl font-extrabold text-thai-red">404</div>
      <p className="mt-2 text-sm text-thai-blue/70">Halaman tidak ditemukan.</p>
      <Link to="/dashboard" className="btn-blue mt-4">Kembali ke dashboard</Link>
    </div>
  </div>
);

export default function App() {
  return (
    <Routes>
      <Route element={<GuestLayout />}>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
      </Route>
      <Route element={<AppLayout />}>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/events" element={<EventsPage />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/users" element={<AdminOnly><Users /></AdminOnly>} />
        <Route path="/activity" element={<AdminOnly><Activity /></AdminOnly>} />
      </Route>
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
