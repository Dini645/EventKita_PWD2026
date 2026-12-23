<?php

/*
|--------------------------------------------------------------------------
| Route API
|--------------------------------------------------------------------------
| File ini memetakan URL dan method HTTP ke method di controller.
| Jika file ini adalah routes/api.php, semua URL otomatis diawali /api
| (contoh: 'events' diakses lewat /api/events).
|
| Method HTTP yang dipakai:
|   GET    = mengambil data
|   POST   = menambah data / menjalankan aksi
|   PUT    = memperbarui data
|   DELETE = menghapus data
*/

// Mengimpor beberapa controller sekaligus dari namespace yang sama (group use)
use App\Http\Controllers\Api\{ActivityController, AuthController, CategoryController, DashboardController, EventController, RegistrationController, UserController};
// Mengimpor facade Route untuk mendefinisikan route
use Illuminate\Support\Facades\Route;

// ---------- Publik ----------
// Route di bagian ini bisa diakses tanpa login.

// throttle:10,1 = maksimal 10 request per 1 menit (per IP untuk tamu),
// untuk membatasi percobaan tebak password (brute-force).
// Jika melebihi batas, server membalas 429 Too Many Requests.
Route::middleware('throttle:10,1')->group(function () { // batasi brute-force
    Route::post('auth/register', [AuthController::class, 'register']); // daftar akun baru
    Route::post('auth/login', [AuthController::class, 'login']);       // login
});

Route::get('events', [EventController::class, 'index']); // daftar semua event

// Detail satu event. {event} adalah parameter URL,
// whereNumber memastikan nilainya hanya angka.
Route::get('events/{event}', [EventController::class, 'show'])->whereNumber('event');

Route::get('categories', [CategoryController::class, 'index']); // daftar kategori

// ---------- Harus login (JWT) ----------
// auth:jwt = request wajib lolos autentikasi guard "jwt".
// Token umumnya dikirim lewat header: Authorization: Bearer <token>.
// Tanpa token yang valid, request ditolak (401 Unauthorized).
Route::middleware('auth:jwt')->group(function () {
    Route::get('auth/me', [AuthController::class, 'me']);          // data user yang sedang login
    Route::post('auth/logout', [AuthController::class, 'logout']); // logout
    Route::get('dashboard', [DashboardController::class, 'index']); // data dashboard

    Route::get('my/registrations', [RegistrationController::class, 'mine']);         // daftar event yang diikuti user
    Route::post('events/{event}/register', [RegistrationController::class, 'store']);    // mendaftar ke event
    Route::delete('events/{event}/register', [RegistrationController::class, 'destroy']); // membatalkan pendaftaran

    // ---------- Khusus admin ----------
    // Grup bersarang: user harus sudah login DAN memiliki role admin.
    // Middleware "role" adalah middleware buatan sendiri; user non-admin
    // seharusnya ditolak (biasanya 403 Forbidden).
    Route::middleware('role:admin')->group(function () {
        // Kelola event
        Route::post('events', [EventController::class, 'store']);             // tambah event
        Route::put('events/{event}', [EventController::class, 'update']);     // ubah event
        Route::delete('events/{event}', [EventController::class, 'destroy']); // hapus event

        // Kelola kategori
        Route::post('categories', [CategoryController::class, 'store']);                // tambah kategori
        Route::put('categories/{category}', [CategoryController::class, 'update']);     // ubah kategori
        Route::delete('categories/{category}', [CategoryController::class, 'destroy']); // hapus kategori

        // Kelola user (tidak ada route tambah, karena akun dibuat lewat register)
        Route::get('users', [UserController::class, 'index']);             // daftar user
        Route::put('users/{user}', [UserController::class, 'update']);     // ubah user
        Route::delete('users/{user}', [UserController::class, 'destroy']); // hapus user

        // Riwayat aktivitas (log)
        Route::get('activity-logs', [ActivityController::class, 'index']);
    });
});

// ---------- Skenario uji 5xx (hanya local/testing) ----------
// Route ini hanya terdaftar jika APP_ENV bernilai "local" atau "testing",
// sehingga tidak tersedia di server produksi.
if (app()->environment(['local', 'testing'])) {
    // Sengaja melempar exception untuk menguji respons error 500
    Route::get('debug/server-error', fn () => throw new RuntimeException('Simulasi error server (500)'));
}