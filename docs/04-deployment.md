# Panduan Deployment (Milestone 04)

Susunan yang direkomendasikan: **Frontend di Vercel/Netlify**, **Backend Laravel di Render/Railway (Docker)** dengan database MySQL/PostgreSQL gratis atau SQLite. Vercel dan Netlify tidak menjalankan PHP, jadi API harus di layanan lain.

## 1. Deploy backend (Render, contoh)
1. Pastikan folder `backend/` sudah berisi proyek Laravel lengkap (hasil `setup`) dan masuk repo GitHub.
2. Render, **New +**, **Web Service**, pilih repo, **Root Directory** = `backend`, **Runtime** = Docker (memakai `backend/Dockerfile`).
3. Environment Variables:

| Variabel | Nilai |
|---|---|
| `APP_ENV` | `production` |
| `APP_DEBUG` | `false` |
| `APP_KEY` | hasil `php artisan key:generate --show` |
| `APP_URL` | URL Render, mis. `https://eventkita-api.onrender.com` |
| `JWT_SECRET` | string acak minimal 32 karakter |
| `JWT_TTL` | `3600` |
| `DB_CONNECTION` | `sqlite` (cepat) atau `mysql` beserta `DB_HOST`, `DB_PORT`, `DB_DATABASE`, `DB_USERNAME`, `DB_PASSWORD` |
| `FRONTEND_URL` | URL frontend, mis. `https://eventkita.vercel.app` |

4. Deploy, lalu uji `https://<api>/api/events`. Catatan: SQLite di disk gratis Render akan reset saat redeploy, jadi pakai MySQL/PostgreSQL untuk data yang harus awet.

## 2. Deploy frontend (Vercel)
1. Vercel, **Add New Project**, pilih repo, **Root Directory** = `frontend`, Framework = Vite.
2. Environment Variable: `VITE_API_URL` = `https://<api>/api`.
3. Deploy. `vercel.json` sudah mengatur rewrite SPA, dan `public/_redirects` melakukan hal yang sama untuk Netlify (build command `npm run build`, publish directory `dist`).
4. Setelah URL frontend terbit, isi `FRONTEND_URL` di backend dengan URL itu (agar CORS lolos), lalu redeploy backend.

## 3. Environment variables dan keamanan
- Kredensial hanya di environment variable layanan hosting, bukan di repo (`.env` sudah di `.gitignore`).
- Ganti `JWT_SECRET` dengan nilai baru yang acak di produksi.
- Setelah seed pertama, ganti sandi akun admin demo.

## 4. Serverless functions (opsional)
Tugas berbasis kejadian dapat dibuat sebagai Vercel Function di `frontend/api/`, misalnya pengingat event H-1. Bagian ini opsional dan belum diimplementasikan.

## 5. Daftar deliverable M04
- [ ] URL aplikasi publik (frontend)
- [ ] URL API publik
- [ ] Repositori final di GitHub/GitLab (dosen sudah diundang)
- [ ] Presentasi atau video demo (lihat `docs/skrip-video-demo.md`)
