
## Tema dan alur akun (pembaruan)

- Warna mengikuti bendera Thailand: merah `#A51931`, putih `#F4F5F8`, biru `#2D2A4A` (diatur di `src/app/globals.css`, blok `@theme`).
- Alur akun: **Daftar akun** (nama, email, kata sandi) lalu **Masuk** dengan akun tersebut. Nama yang diisi saat daftar tampil di navbar dan sapaan.
- Mendaftar sebagai Admin memerlukan **kode admin** yang diatur lewat `ADMIN_CODE` di `.env` (nilai contoh: `eventkita-admin`). Ganti sebelum dipakai di server sungguhan.
- Halaman masuk dan daftar punya tab Pengguna dan Admin; akun hanya bisa masuk lewat tab sesuai perannya.
