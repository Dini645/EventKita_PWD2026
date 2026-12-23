<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Services\ActivityLogger;
use Illuminate\Http\Request;

class UserController extends Controller
{
    public function index(Request $r)
    {
        $q = User::withCount('registrations')->orderByDesc('created_at');
        if ($s = $r->query('q')) $q->where(fn ($w) => $w->where('name', 'like', "%$s%")->orWhere('email', 'like', "%$s%"));
        return response()->json($q->paginate((int) $r->query('per_page', 15)));
    }

    public function update(Request $r, User $user)
    {
        $data = $r->validate(['name' => 'sometimes|string|max:100', 'role' => 'sometimes|in:admin,user']);
        if ($user->id === $r->user()->id && isset($data['role']) && $data['role'] !== 'admin') {
            return response()->json(['message' => 'Kamu tidak bisa menurunkan role dirimu sendiri.'], 422);
        }
        $user->update($data);
        ActivityLogger::log($r->user()->id, 'user_update', "User #{$user->id} ({$user->email})", $r);
        return response()->json(['data' => $user]);
    }

    public function destroy(Request $r, User $user)
    {
        if ($user->id === $r->user()->id) {
            return response()->json(['message' => 'Kamu tidak bisa menghapus akunmu sendiri.'], 422);
        }
        $email = $user->email;
        $user->delete();
        ActivityLogger::log($r->user()->id, 'user_delete', "User dihapus: $email", $r);
        return response()->json(['message' => 'User dihapus.']);
    }
}
