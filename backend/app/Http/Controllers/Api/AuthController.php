<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Services\ActivityLogger;
use App\Support\JwtService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class AuthController extends Controller
{
    public function register(Request $r, JwtService $jwt)
    {
        $data = $r->validate([
            'name' => 'required|string|max:100',
            'email' => 'required|email|unique:users,email',
            'password' => 'required|string|min:8|confirmed',
        ]);
        $user = User::create([
            'name' => $data['name'], 'email' => $data['email'],
            'password_hash' => Hash::make($data['password']), 'role' => 'user',
        ]);
        ActivityLogger::log($user->id, 'register', "Akun baru: {$user->email}", $r);
        return response()->json(['user' => $user->fresh()] + $jwt->issue($user->id, $user->role), 201);
    }

    public function login(Request $r, JwtService $jwt)
    {
        $data = $r->validate(['email' => 'required|email', 'password' => 'required|string']);
        $user = User::where('email', $data['email'])->first();

        if (!$user || !Hash::check($data['password'], $user->password_hash)) {
            ActivityLogger::log($user?->id, 'login_failed', "Gagal login: {$data['email']}", $r);
            return response()->json(['message' => 'Email atau kata sandi salah.'], 401);
        }
        ActivityLogger::log($user->id, 'login', 'Login berhasil', $r);
        return response()->json(['user' => $user] + $jwt->issue($user->id, $user->role));
    }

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
