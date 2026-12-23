<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;

/**
 * Sanitasi data (Milestone 02): trim + buang tag HTML/JS dari semua input teks
 * agar bebas XSS tersimpan. Kata sandi tidak diubah. Anti SQL injection dijamin
 * oleh Eloquent/Query Builder (prepared statement), bukan oleh middleware ini.
 */
class SanitizeInput
{
    // Field yang tidak boleh diubah, agar password tetap persis seperti yang diketik
    private const SKIP = ['password', 'password_confirmation'];

    public function handle(Request $request, Closure $next)
    {
        // Ganti input asli dengan input yang sudah dibersihkan
        $request->merge($this->clean($request->all()));

        // Lanjutkan permintaan ke controller
        return $next($request);
    }

    /** Membersihkan data satu per satu, termasuk array di dalamnya. */
    private function clean(array $data): array
    {
        foreach ($data as $key => $value) {
            if (is_array($value)) {
                // Jika nilainya array, bersihkan juga isinya (rekursif)
                $data[$key] = $this->clean($value);
            } elseif (is_string($value) && !in_array($key, self::SKIP, true)) {
                // strip_tags: buang tag HTML, trim: buang spasi di awal dan akhir
                $data[$key] = trim(strip_tags($value));
            }
        }
        return $data;
    }
}