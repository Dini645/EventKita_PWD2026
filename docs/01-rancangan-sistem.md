# Dokumen Rancangan Sistem EventKita

**Judul:** Pengembangan Sistem Informasi Pengelolaan dan Pendaftaran Event Berbasis Web
**Mata kuliah:** Pemrograman Web Dinamis (PWD) 2026, Universitas Ahmad Dahlan
**Pengembang:** Dini (NIM 2400018084)

## 1. Latar belakang dan tujuan
EventKita adalah aplikasi web untuk mengelola informasi kegiatan dan memudahkan pengguna mencari serta mendaftar ke event. Admin menambah, mengubah, menghapus, dan mengelola event. Pengguna melihat daftar event, membaca detail, mendaftar, dan melihat riwayat pendaftarannya. Antarmuka sederhana dan responsif untuk laptop maupun smartphone.

Tujuan:
1. Mempermudah admin mengelola informasi event.
2. Memudahkan pengguna mencari kegiatan sesuai minat.
3. Mempermudah pendaftaran event secara online.
4. Menyediakan informasi dan riwayat pendaftaran dalam satu sistem.

## 2. Aktor dan kebutuhan fungsional
| Kode | Kebutuhan | Aktor |
|---|---|---|
| F1 | Registrasi, login, logout (JWT) | Semua |
| F2 | Melihat, mencari, dan memfilter daftar event | Semua |
| F3 | Melihat detail event (kuota tersisa, status) | Semua |
| F4 | Mendaftar dan membatalkan pendaftaran event | User |
| F5 | Melihat riwayat pendaftaran | User |
| F6 | CRUD event dan kategori | Admin |
| F7 | Mengelola pengguna (ubah role, hapus) | Admin |
| F8 | Melihat log aktivitas dan statistik | Admin |

Kebutuhan non-fungsional: responsif, kata sandi di-hash, endpoint privat dilindungi JWT, input disanitasi, pesan error yang jelas, kuota dijaga dari pendaftaran bersamaan.

## 3. Use case
```mermaid
flowchart LR
  U([User]) --> F1[Login / Register]
  U --> F2[Cari & lihat event]
  U --> F4[Daftar / batal event]
  U --> F5[Riwayat pendaftaran]
  A([Admin]) --> F1
  A --> F6[CRUD event & kategori]
  A --> F7[Kelola pengguna]
  A --> F8[Log aktivitas & statistik]
```

## 4. Arsitektur
```mermaid
flowchart LR
  B[Browser: React + Vite] -- "REST JSON + Bearer JWT" --> API[Laravel API /api]
  API --> M[(MySQL / SQLite)]
  API --> L[ActivityLogger]
```
- Frontend: React 19, Vite, React Router, Tailwind, GSAP, Motion, Lenis.
- Backend: Laravel (PHP 8.2+), custom `JwtGuard`, `JwtService` (HS256), middleware `role` dan `SanitizeInput`.

## 5. Rancangan basis data (ERD)
Gambar ERD: `docs/erd.png`.

```mermaid
erDiagram
  categories ||--o{ events : memiliki
  users ||--o{ registrations : mendaftar
  events ||--o{ registrations : "di daftar"
  users ||--o{ activity_logs : mencatat
  categories { bigint id PK
    string name
    timestamp created_at }
  events { bigint id PK
    bigint category_id FK
    string title
    text description
    string location
    datetime event_date
    int quota
    enum status
    timestamp created_at }
  users { bigint id PK
    string name
    string email
    string password_hash
    enum role
    timestamp created_at }
  registrations { bigint id PK
    bigint user_id FK
    bigint event_id FK
    timestamp created_at }
  activity_logs { bigint id PK
    bigint user_id FK
    string action
    string description
    string ip_address
    timestamp created_at }
```

Aturan data: `users.email` unik, `registrations (user_id, event_id)` unik, `events.status` berisi open/closed/cancelled, `users.role` berisi admin/user. Kategori yang masih dipakai event tidak bisa dihapus. Menghapus event atau user menghapus pendaftarannya (cascade).

## 6. Alur pendaftaran event
1. User menekan **Daftar**, frontend memanggil `POST /events/{id}/register` dengan JWT.
2. Backend membuka transaksi dan mengunci baris event (`lockForUpdate`).
3. Validasi berurutan: status open, belum lewat, belum terdaftar, kuota tersisa. Gagal menghasilkan `409`.
4. Berhasil: simpan registrasi, catat log aktivitas, balas `201`.

## 7. Rancangan antarmuka
Tema warna bendera Thailand: merah `#A51931`, putih, biru `#2D2A4A`. Halaman: Login, Register, Dashboard, Event, Profil & Riwayat, Pengguna (admin), Log Aktivitas (admin).
