<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Services\ActivityLogger;
use App\Support\JwtService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

/** Mengurus register, login, data user yang sedang login, dan logout. */
class AuthController extends Controller
{
    public function register(Request $r, JwtService $jwt)
    {
        // Validasi input; jika gagal, Laravel otomatis membalas 422
        $data = $r->validate([
            'name' => 'required|string|max:100',
            'email' => 'required|email|unique:users,email', // email belum terdaftar
            'password' => 'required|string|min:8|confirmed', // harus sama dengan konfirmasi
        ]);

        // Simpan user baru; password di-hash dan role selalu 'user'
        $user = User::create([
            'name' => $data['name'], 'email' => $data['email'],
            'password_hash' => Hash::make($data['password']), 'role' => 'user',
        ]);

        // Catat aktivitas, lalu kirim data user beserta token (201 = berhasil dibuat)
        ActivityLogger::log($user->id, 'register', "Akun baru: {$user->email}", $r);
        return response()->json(['user' => $user->fresh()] + $jwt->issue($user->id, $user->role), 201);
    }

    public function login(Request $r, JwtService $jwt)
    {
        // Email dan password wajib diisi
        $data = $r->validate(['email' => 'required|email', 'password' => 'required|string']);
        $user = User::where('email', $data['email'])->first();

        // Cek apakah user ada dan password cocok dengan hash
        if (!$user || !Hash::check($data['password'], $user->password_hash)) {
            ActivityLogger::log($user?->id, 'login_failed', "Gagal login: {$data['email']}", $r);
            // Pesan dibuat umum agar tidak ketahuan email mana yang terdaftar
            return response()->json(['message' => 'Email atau kata sandi salah.'], 401);
        }

        // Login berhasil: catat aktivitas dan kirim token
        ActivityLogger::log($user->id, 'login', 'Login berhasil', $r);
        return response()->json(['user' => $user] + $jwt->issue($user->id, $user->role));
    }

    /** Mengembalikan data user pemilik token. */
    public function me(Request $r)
    {
        return response()->json(['user' => $r->user()]);
    }

    public function logout(Request $r)
    {
        // JWT stateless: token dibuang di sisi klien; aksi dicatat ke log.
        ActivityLogger::log($r->user()->id, 'logout', 'Logout', $r);
        return response()->json(['message' => 'Berhasil keluar.']);
    }
}