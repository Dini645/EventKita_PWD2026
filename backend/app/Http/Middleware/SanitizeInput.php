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
    private const SKIP = ['password', 'password_confirmation'];

    public function handle(Request $request, Closure $next)
    {
        $request->merge($this->clean($request->all()));
        return $next($request);
    }

    private function clean(array $data): array
    {
        foreach ($data as $key => $value) {
            if (is_array($value)) {
                $data[$key] = $this->clean($value);
            } elseif (is_string($value) && !in_array($key, self::SKIP, true)) {
                $data[$key] = trim(strip_tags($value));
            }
        }
        return $data;
    }
}
