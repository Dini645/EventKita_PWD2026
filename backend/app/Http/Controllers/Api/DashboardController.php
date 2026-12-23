<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Event;
use App\Models\Registration;
use App\Models\User;
use Illuminate\Http\Request;

class DashboardController extends Controller
{
    public function index(Request $r)
    {
        $u = $r->user();
        $upcoming = Event::where('status', 'open')->where('event_date', '>=', now())->count();

        if ($u->role === 'admin') {
            return response()->json(['role' => 'admin', 'stats' => [
                'users' => User::count(),
                'events' => Event::count(),
                'registrations' => Registration::count(),
                'upcoming_open' => $upcoming,
            ]]);
        }
        return response()->json(['role' => 'user', 'stats' => [
            'my_registrations' => Registration::where('user_id', $u->id)->count(),
            'upcoming_open' => $upcoming,
        ]]);
    }
}
