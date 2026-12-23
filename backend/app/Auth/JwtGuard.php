<?php

namespace App\Auth;

use App\Support\JwtService;
use Illuminate\Auth\GuardHelpers;
use Illuminate\Contracts\Auth\Guard;
use Illuminate\Contracts\Auth\UserProvider;
use Illuminate\Http\Request;

/** Custom guard: membaca Authorization: Bearer <jwt> lalu memuat user dari `sub`. */
class JwtGuard implements Guard
{
    // Menyediakan fungsi bawaan Laravel seperti check(), guest(), dan id()
    use GuardHelpers;

    public function __construct(
        UserProvider $provider,      // pengambil data user dari database
        private Request $request,    // permintaan HTTP yang sedang diproses
        private JwtService $jwt      // pembuat dan pemeriksa token
    ) {
        $this->provider = $provider;
    }

    /** Mengembalikan user yang sedang login, atau null jika token tidak valid. */
    public function user()
    {
        // Kalau user sudah dimuat, pakai lagi tanpa query ulang
        if ($this->user !== null) return $this->user;

        // Ambil token dari header Authorization, lalu periksa keasliannya
        $payload = $this->jwt->decode($this->request->bearerToken());

        if ($payload) {
            // Cari user berdasarkan ID yang tersimpan di `sub`
            $this->user = $this->provider->retrieveById($payload['sub']);
        }

        return $this->user;
    }

    /** Wajib ada karena aturan interface Guard, tetapi tidak dipakai. */
    public function validate(array $credentials = []): bool
    {
        return false; // login ditangani AuthController
    }
}