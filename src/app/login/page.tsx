import { redirect } from "next/navigation";
import AuthForm from "@/components/AuthForm";
import { getSession } from "@/lib/session";

export default async function Login({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const s = await getSession();
  if (s) redirect(s.role === "admin" ? "/admin" : "/events");
  return <AuthForm mode="login" defaultEmail={sp.email} defaultRole={sp.role === "admin" ? "admin" : "user"} next={sp.next}
    notice={sp.baru ? "Akun berhasil dibuat. Silakan masuk dengan akun Anda." : undefined} />;
}
