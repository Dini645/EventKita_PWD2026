
<?php

namespace App\Support;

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

        $payload = [
            'sub' => $userId,
            'role' => $role,
            'iat' => $now,
            'exp' => $now + $this->ttl
        ];

        return [
            'token' => $this->encode($payload),
            'expires_in' => $this->ttl
        ];
    }

    public function encode(array $payload): string
    {
        $header = $this->b64(json_encode([
            'typ' => 'JWT',
            'alg' => 'HS256'
        ]));

        $body = $this->b64(json_encode($payload));

        $sig = $this->b64(
            hash_hmac('sha256', "$header.$body", $this->secret, true)
        );

        return "$header.$body.$sig";
    }

    public function decode(?string $token): ?array
    {
        if (!$token || empty($this->secret)) {
            return null;
        }

        $parts = explode('.', $token);

        if (count($parts) !== 3) {
            return null;
        }

        [$header, $body, $sig] = $parts;

        $decodedHeader = json_decode($this->unb64($header), true);

        if (
            !is_array($decodedHeader) ||
            ($decodedHeader['alg'] ?? '') !== 'HS256' ||
            ($decodedHeader['typ'] ?? '') !== 'JWT'
        ) {
            return null;
        }

        $expected = $this->b64(
            hash_hmac('sha256', "$header.$body", $this->secret, true)
        );

        if (!hash_equals($expected, $sig)) {
            return null;
        }

        $payload = json_decode($this->unb64($body), true);

        if (
            !is_array($payload) ||
            !isset($payload['sub'], $payload['exp']) ||
            !is_numeric($payload['sub']) ||
            !is_numeric($payload['exp']) ||
            (int) $payload['exp'] <= time()
        ) {
            return null;
        }

        return $payload;
    }

    private function b64(string $s): string
    {
        return rtrim(strtr(base64_encode($s), '+/', '-_'), '=');
    }

    private function unb64(string $s): string
    {
        $decoded = base64_decode(
            strtr($s, '-_', '+/') . str_repeat('=', (4 - strlen($s) % 4) % 4),
            true
        );

        return $decoded !== false ? $decoded : '';
    }
}
