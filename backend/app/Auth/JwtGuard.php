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
    use GuardHelpers;

    public function __construct(
        UserProvider $provider,
        private Request $request,
        private JwtService $jwt
    ) {
        $this->provider = $provider;
    }

    public function user()
    {
        if ($this->user !== null) return $this->user;

        $payload = $this->jwt->decode($this->request->bearerToken());
        if ($payload) {
            $this->user = $this->provider->retrieveById($payload['sub']);
        }
        return $this->user;
    }

    public function validate(array $credentials = []): bool
    {
        return false; // login ditangani AuthController
    }
}
