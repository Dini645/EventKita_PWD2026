<?php

namespace App\Support;

/**
 * JWT HS256 sederhana tanpa library eksternal.
 * Format: base64url(header).base64url(payload).base64url(signature)
 */
class JwtService
{
    private string $secret;
    private int $ttl;

    public function __construct()
    {
        $this->secret = (string) config('jwt.secret');
        $this->ttl = (int) config('jwt.ttl', 3600);
    }

    public function issue(int $userId, string $role): array
    {
        $now = time();
        $payload = ['sub' => $userId, 'role' => $role, 'iat' => $now, 'exp' => $now + $this->ttl];
        return ['token' => $this->encode($payload), 'expires_in' => $this->ttl];
    }

    public function encode(array $payload): string
    {
        $header = $this->b64(json_encode(['typ' => 'JWT', 'alg' => 'HS256']));
        $body = $this->b64(json_encode($payload));
        $sig = $this->b64(hash_hmac('sha256', "$header.$body", $this->secret, true));
        return "$header.$body.$sig";
    }

    /** Mengembalikan payload jika token valid & belum kedaluwarsa, selain itu null. */
    public function decode(?string $token): ?array
    {
        if (!$token) return null;
        $parts = explode('.', $token);
        if (count($parts) !== 3) return null;
        [$header, $body, $sig] = $parts;

        $expected = $this->b64(hash_hmac('sha256', "$header.$body", $this->secret, true));
        if (!hash_equals($expected, $sig)) return null;

        $payload = json_decode($this->unb64($body), true);
        if (!is_array($payload) || ($payload['exp'] ?? 0) < time()) return null;
        return $payload;
    }

    private function b64(string $s): string
    {
        return rtrim(strtr(base64_encode($s), '+/', '-_'), '=');
    }

    private function unb64(string $s): string
    {
        return base64_decode(strtr($s, '-_', '+/')) ?: '';
    }
}
