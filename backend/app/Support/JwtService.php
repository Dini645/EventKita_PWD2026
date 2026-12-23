<?php

namespace App\Support;

/**
 * JWT HS256 sederhana tanpa library eksternal.
 * Format: base64url(header).base64url(payload).base64url(signature)
 */
class JwtService
{
    private string $secret; // kunci rahasia untuk menandatangani token
    private int $ttl;       // masa berlaku token (detik)

    public function __construct()
    {
        // Ambil pengaturan dari config/jwt.php
        $this->secret = (string) config('jwt.secret');
        $this->ttl = (int) config('jwt.ttl', 3600); // default 1 jam
    }

    /** Membuat token baru setelah register atau login berhasil. */
    public function issue(int $userId, string $role): array
    {
        $now = time();
        // sub = ID user, iat = waktu dibuat, exp = waktu kedaluwarsa
        $payload = ['sub' => $userId, 'role' => $role, 'iat' => $now, 'exp' => $now + $this->ttl];
        return ['token' => $this->encode($payload), 'expires_in' => $this->ttl];
    }

    /** Menyusun token: header.payload.signature */
    public function encode(array $payload): string
    {
        $header = $this->b64(json_encode(['typ' => 'JWT', 'alg' => 'HS256']));
        $body = $this->b64(json_encode($payload));
        // Signature dibuat dengan kunci rahasia agar isi token tidak bisa dipalsukan
        $sig = $this->b64(hash_hmac('sha256', "$header.$body", $this->secret, true));
        return "$header.$body.$sig";
    }

    /** Mengembalikan payload jika token valid & belum kedaluwarsa, selain itu null. */
    public function decode(?string $token): ?array
    {
        if (!$token) return null; // token tidak dikirim

        $parts = explode('.', $token);
        if (count($parts) !== 3) return null; // format token salah
        [$header, $body, $sig] = $parts;

        // Hitung ulang signature, lalu bandingkan dengan yang dikirim
        $expected = $this->b64(hash_hmac('sha256', "$header.$body", $this->secret, true));
        if (!hash_equals($expected, $sig)) return null; // perbandingan yang aman dari timing attack

        // Baca isi token, tolak jika rusak atau sudah kedaluwarsa
        $payload = json_decode($this->unb64($body), true);
        if (!is_array($payload) || ($payload['exp'] ?? 0) < time()) return null;
        return $payload;
    }

    /** Encode Base64 versi URL (tanpa karakter +, /, dan =). */
    private function b64(string $s): string
    {
        return rtrim(strtr(base64_encode($s), '+/', '-_'), '=');
    }

    /** Kebalikan dari b64(): decode Base64 versi URL. */
    private function unb64(string $s): string
    {
        return base64_decode(strtr($s, '-_', '+/')) ?: '';
    }
}