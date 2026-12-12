import { redirect } from "next/navigation";
import AdminPanel from "@/components/AdminPanel";
import { listCategories, listEvents } from "@/lib/events";
import { getSession } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function Admin() {
  const s = await getSession();
  if (!s) redirect("/login?next=/admin");
  if (s.role !== "admin") redirect("/events");
  const [events, categories] = await Promise.all([listEvents(), listCategories()]);
  return <AdminPanel name={s.name} events={events} categories={categories.map((c) => c.name)} />;
}
