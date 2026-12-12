import { redirect } from "next/navigation";
import AuthForm from "@/components/AuthForm";
import { getSession } from "@/lib/session";

export default async function DaftarAkun() {
  if (await getSession()) redirect("/events");
  return <AuthForm mode="register" />;
}
