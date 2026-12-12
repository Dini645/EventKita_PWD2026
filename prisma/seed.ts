import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const db = new PrismaClient();
const hari = (n: number, jam = 9) => {
  const d = new Date();
  d.setDate(d.getDate() + n);
  d.setHours(jam - 7, 0, 0, 0); // jam WIB -> UTC
  return d;
};

async function main() {
  const [admin, dini] = await Promise.all([
    db.user.upsert({ where: { email: "admin@eventkita.test" }, update: {},
      create: { name: "Admin EventKita", email: "admin@eventkita.test", role: "admin", passwordHash: await bcrypt.hash("admin123", 10) } }),
    db.user.upsert({ where: { email: "dini@eventkita.test" }, update: {},
      create: { name: "Dini", email: "dini@eventkita.test", role: "user", passwordHash: await bcrypt.hash("user12345", 10) } }),
  ]);

  await db.registration.deleteMany();
  await db.event.deleteMany();
  const kategori: Record<string, string> = {};
  for (const name of ["Teknologi", "Kuliner", "Desain", "Musik", "Olahraga"]) {
    kategori[name] = (await db.category.upsert({ where: { name }, update: {}, create: { name } })).id;
  }

  const data = [
    ["Teknologi", "Workshop Next.js untuk Pemula", "Membangun aplikasi web pertama dengan Next.js, dari routing sampai basis data.", "Yogyakarta", 6, 40, "aktif"],
    ["Kuliner", "Festival Kuliner Nusantara", "Dua hari mencicipi masakan dari berbagai daerah bersama pelaku UMKM.", "Jakarta", 10, 200, "aktif"],
    ["Desain", "Seminar Desain Antarmuka", "Prinsip desain UI yang mudah dipakai, dengan studi kasus aplikasi lokal.", "Bandung", 14, 3, "aktif"],
    ["Musik", "Konser Musik Akustik", "Malam akustik di taman kota bersama musisi independen.", "Surabaya", 21, 150, "aktif"],
    ["Olahraga", "Fun Run 5K Merah Putih", "Lari santai 5 kilometer untuk semua usia di sekitar alun-alun.", "Semarang", 28, 300, "aktif"],
    ["Teknologi", "Meetup Komunitas Pengembang Web", "Berbagi pengalaman dan tanya jawab seputar pengembangan web.", "Yogyakarta", 35, 60, "dibatalkan"],
    ["Desain", "Pameran Poster Mahasiswa", "Karya poster terbaik mahasiswa desain komunikasi visual.", "Malang", -5, 80, "aktif"],
  ] as const;

  const dibuat = [];
  for (const [k, title, description, location, offset, quota, status] of data) {
    dibuat.push(await db.event.create({ data: { title, description, location, quota, status, eventDate: hari(offset), categoryId: kategori[k] } }));
  }
  await db.registration.create({ data: { userId: dini.id, eventId: dibuat[0].id } });
  await db.registration.create({ data: { userId: dini.id, eventId: dibuat[3].id } });
  console.log(`Seed selesai: admin ${admin.email}, pengguna ${dini.email}, ${dibuat.length} event.`);
}

main().finally(() => db.$disconnect());
