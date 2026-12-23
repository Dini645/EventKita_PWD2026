# EventKita API

Base URL: `http://localhost:8000/api`. Header: `Accept: application/json`. Endpoint terproteksi memakai `Authorization: Bearer <token>`.

Format error: `{ "message": "..." }`; validasi (422): `{ "message": "...", "errors": { "field": ["..."] } }`.

| Method | Endpoint | Akses | Keterangan |
|---|---|---|---|
| POST | /auth/register | Publik | Body: name, email, password, password_confirmation. Mengembalikan user + token |
| POST | /auth/login | Publik | Body: email, password. Mengembalikan `{user, token, expires_in}` |
| GET | /auth/me | Login | Profil pengguna saat ini |
| POST | /auth/logout | Login | Mencatat logout (token dibuang di klien) |
| GET | /dashboard | Login | Statistik sesuai role |
| GET | /events | Publik | Query: q, category_id, status, page, per_page. Berisi `registrations_count`, `remaining`, `is_registered` |
| GET | /events/{id} | Publik | Detail event |
| POST | /events | Admin | category_id, title, description, location, event_date, quota, status |
| PUT | /events/{id} | Admin | Field sama dengan POST |
| DELETE | /events/{id} | Admin | Hapus event + pendaftarannya |
| GET | /categories | Publik | Daftar kategori (+ events_count) |
| POST/PUT/DELETE | /categories[/{id}] | Admin | Body: name. Hapus ditolak (409) jika dipakai event |
| POST | /events/{id}/register | Login | Daftar. 409 jika penuh, ditutup, sudah lewat, atau sudah terdaftar |
| DELETE | /events/{id}/register | Login | Batalkan pendaftaran |
| GET | /my/registrations | Login | Riwayat pendaftaran sendiri |
| GET | /users | Admin | Query: q, page |
| PUT | /users/{id} | Admin | name, role (admin/user) |
| DELETE | /users/{id} | Admin | Tidak bisa menghapus diri sendiri |
| GET | /activity-logs | Admin | Query: action, page |

Kode status: 200/201 sukses, 401 token tidak valid/kedaluwarsa, 403 bukan admin, 404 tidak ditemukan, 409 konflik aturan bisnis, 422 validasi gagal.

## JWT
HS256, payload `{ sub, role, iat, exp }`. Masa berlaku diatur `JWT_TTL` (detik), kunci `JWT_SECRET` di `.env`.

## Skenario error (diuji di folder "04 Skenario Error" pada koleksi Postman)

| Kode | Skenario | Contoh |
|---|---|---|
| 401 | Kata sandi salah / tanpa token / token palsu atau kedaluwarsa | `POST /auth/login`, `GET /my/registrations` |
| 403 | User biasa mengakses endpoint admin | `POST /events`, `GET /users` |
| 404 | Event atau rute tidak ada | `GET /events/999999` |
| 405 | Method HTTP salah | `PUT /auth/login` |
| 409 | Kuota penuh, daftar ganda, event ditutup, kategori masih dipakai | `POST /events/1/register` dua kali |
| 422 | Validasi gagal | `POST /auth/register` dengan email tidak valid |
| 429 | Terlalu banyak percobaan login (maks 10 per menit) | `POST /auth/login` berulang |
| 500 | Simulasi kesalahan server (hanya `APP_ENV=local/testing`) | `GET /debug/server-error` |

## Keamanan data
- **SQL injection**: semua query lewat Eloquent/Query Builder (prepared statement), tidak ada SQL mentah dari input.
- **XSS**: middleware `SanitizeInput` menjalankan `trim` + `strip_tags` pada semua input teks (kecuali kata sandi); React juga meng-escape output.
- **Kata sandi**: di-hash dengan bcrypt (`Hash::make`), disimpan di kolom `password_hash`.
- **Brute-force**: `throttle:10,1` pada login dan register.
- **CORS**: hanya origin di `FRONTEND_URL`.
