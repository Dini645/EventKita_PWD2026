import { Prisma } from "@prisma/client";
import { db } from "./db";

const include = { category: true, _count: { select: { registrations: true } } } satisfies Prisma.EventInclude;
type Row = Prisma.EventGetPayload<{ include: typeof include }>;

export const STATUS = ["aktif", "dibatalkan", "selesai"] as const;

export type EventItem = {
  id: string; title: string; description: string; location: string; eventDate: string;
  quota: number; status: string; category: string; registered: number;
};

export function toItem(e: Row): EventItem {
  const status = e.status === "dibatalkan" ? "dibatalkan" : e.eventDate < new Date() ? "selesai" : e.status;
  return { id: e.id, title: e.title, description: e.description, location: e.location, eventDate: e.eventDate.toISOString(),
    quota: e.quota, status, category: e.category.name, registered: e._count.registrations };
}

export async function listEvents(opts: { q?: string; kategori?: string } = {}) {
  const where: Prisma.EventWhereInput = {};
  if (opts.q) where.OR = [{ title: { contains: opts.q } }, { location: { contains: opts.q } }, { description: { contains: opts.q } }];
  if (opts.kategori) where.category = { name: opts.kategori };
  return (await db.event.findMany({ where, include, orderBy: { eventDate: "asc" } })).map(toItem);
}

export async function getEvent(id: string) {
  const r = await db.event.findUnique({ where: { id }, include });
  return r ? toItem(r) : null;
}

export const listCategories = () => db.category.findMany({ orderBy: { name: "asc" } });

type Parsed = { error: string } | { data: Prisma.EventCreateInput };

export function parseEventInput(b: Record<string, unknown>): Parsed {
  const title = String(b.title ?? "").trim();
  const description = String(b.description ?? "").trim();
  const location = String(b.location ?? "").trim();
  const categoryName = String(b.category ?? "").trim();
  const quota = Number(b.quota);
  const eventDate = new Date(String(b.eventDate ?? ""));
  const status = String(b.status ?? "aktif");
  if (!title || !description || !location || !categoryName) return { error: "Judul, kategori, lokasi, dan deskripsi wajib diisi."};
  if (Number.isNaN(eventDate.getTime())) return { error: "Tanggal event tidak valid."};
  if (!Number.isInteger(quota) || quota < 1) return { error: "Kuota harus berupa bilangan bulat minimal 1."};
  if (!(STATUS as readonly string[]).includes(status)) return { error: "Status event tidak valid."};
  const data: Prisma.EventCreateInput = {
    title, description, location, quota, status, eventDate,
    category: { connectOrCreate: { where: { name: categoryName }, create: { name: categoryName } } },
  };
  return { data};
}
