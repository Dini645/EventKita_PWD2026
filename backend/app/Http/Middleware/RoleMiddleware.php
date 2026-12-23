<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;

/** Middleware pembatas akses berdasarkan role, contoh: role:admin */
class RoleMiddleware
{
    // $roles berisi daftar role yang diizinkan, diambil dari routes/api.php
    public function handle(Request $request, Closure $next, string ...$roles)
    {
        // Ambil user yang sedang login
        $user = $request->user();

        // Tolak jika belum login atau role-nya tidak termasuk yang diizinkan
        if (!$user || !in_array($user->role, $roles, true)) {
            // 403 = tidak punya izin
            return response()->json(['message' => 'Akses ditolak. Hanya untuk: ' . implode(', ', $roles)], 403);
        }

        // Lolos pemeriksaan, lanjutkan permintaan ke controller
        return $next($request);
    }
}