# EventKita

Pengembangan Sistem Informasi Pengelolaan dan Pendaftaran Event Berbasis Web (Proyek PWD 2026).

| Bagian | Teknologi |
|---|---|
| `backend/` | Laravel (PHP) REST API, JWT HS256 (custom guard), sanitasi input, rate limit |
| `frontend/` | React 19 + **Vite**, React Router, Tailwind, GSAP, Motion, Lenis |
| `docs/` | Rancangan sistem, ERD, deployment, skrip video, checklist milestone |

Tema warna bendera Thailand: merah `#A51931`, putih, biru `#2D2A4A`.

## Menjalankan di Windows (XAMPP)
Prasyarat: PHP 8.2+ (dari XAMPP, pastikan `php` dan `composer` ada di PATH), Composer, Node.js 20+.
```powershell
.\setup.ps1                       # skeleton Laravel + migrasi + seed + npm install
cd backend;  php artisan serve --port=8000      # terminal 1
cd frontend; npm run dev                         # terminal 2 -> http://localhost:5173
```
Linux/macOS/WSL: `make setup`, `make backend`, `make frontend`.

Akun demo (sandi `password123`): `admin@eventkita.test` (admin), `dini@eventkita.test` (user).

MySQL XAMPP: buat database `eventkita` di phpMyAdmin, ubah blok `DB_*` di `backend/.env`, lalu `php artisan migrate:fresh --seed`.

## Pengujian API
Impor `backend/docs/EventKita.postman_collection.json` ke Postman, lalu jalankan folder 01 sampai 05 lewat **Collection Runner** (backend harus berjalan dengan `APP_ENV=local`). Dokumentasi endpoint: `backend/docs/API.md`.

## Milestone
Lihat `docs/checklist-milestone.md`. Bagian yang harus kamu lakukan sendiri: push ke GitHub dan undang dosen (`scripts/git-init.ps1`), deploy (`docs/04-deployment.md`), dan rekam video demo.
