# Checklist Milestone 01-04

| Milestone | Deliverable dosen | Lokasi / status |
|---|---|---|
| 01 | Desain basis data (ERD min. 3 tabel) | `docs/erd.png`, `docs/01-rancangan-sistem.md` (5 tabel) |
| 01 | Dokumen rancangan sistem | `docs/01-rancangan-sistem.md` |
| 01 | Repo Git dengan commit awal, undang dosen | Jalankan `scripts/git-init.ps1` (atau `.sh`), push, undang `supriyanto@uad.ac.id` (**manual**) |
| 01 | Build tool Vite | `frontend/vite.config.ts` |
| 02 | CRUD RESTful API PHP | `backend/routes/api.php`, `app/Http/Controllers/Api` |
| 02 | Autentikasi JWT | `app/Support/JwtService.php`, `app/Auth/JwtGuard.php` |
| 02 | Sanitasi data (SQLi/XSS) | `app/Http/Middleware/SanitizeInput.php`, Eloquent |
| 02 | Dokumentasi Postman + skenario 4xx/5xx | `backend/docs/EventKita.postman_collection.json`, `backend/docs/API.md` |
| 03 | Komponen UI kustom modular | `frontend/src/components` |
| 03 | Fetch API async/await | `frontend/src/lib/api.ts` |
| 03 | Penanganan error (loading/error/toast) | `frontend/src/pages`, `components/Toast.tsx` |
| 03 | Prototipe CRUD + Login lokal | seluruh `frontend/src/pages` |
| 04 | Hosting frontend Vercel/Netlify, env vars | `docs/04-deployment.md`, `frontend/vercel.json` (**deploy manual**) |
| 04 | URL publik, repo final, video demo | **manual**, lihat `docs/skrip-video-demo.md` |
