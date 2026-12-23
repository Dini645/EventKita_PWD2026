<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Event;
use App\Models\Registration;
use App\Services\ActivityLogger;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class RegistrationController extends Controller
{
    public function mine(Request $r)
    {
        $rows = Registration::with('event.category')->where('user_id', $r->user()->id)->latest('created_at')->get();
        return response()->json(['data' => $rows]);
    }

    public function store(Request $r, Event $event)
    {
        $userId = $r->user()->id;

        $result = DB::transaction(function () use ($event, $userId) {
            $e = Event::whereKey($event->id)->lockForUpdate()->first();
            if ($e->status !== 'open') return [409, 'Pendaftaran untuk event ini sudah ditutup.'];
            if ($e->event_date->isPast()) return [409, 'Event sudah berlalu.'];
            if (Registration::where('user_id', $userId)->where('event_id', $e->id)->exists()) return [409, 'Kamu sudah terdaftar di event ini.'];
            if ($e->registrations()->count() >= $e->quota) return [409, 'Kuota event sudah penuh.'];

            return [201, Registration::create(['user_id' => $userId, 'event_id' => $e->id])];
        });

        [$code, $payload] = $result;
        if ($code !== 201) return response()->json(['message' => $payload], $code);

        ActivityLogger::log($userId, 'registration_create', "Daftar event #{$event->id}: {$event->title}", $r);
        return response()->json(['data' => $payload->load('event.category')], 201);
    }

    public function destroy(Request $r, Event $event)
    {
        $deleted = Registration::where('user_id', $r->user()->id)->where('event_id', $event->id)->delete();
        if (!$deleted) return response()->json(['message' => 'Kamu belum terdaftar di event ini.'], 404);

        ActivityLogger::log($r->user()->id, 'registration_cancel', "Batal daftar event #{$event->id}: {$event->title}", $r);
        return response()->json(['message' => 'Pendaftaran dibatalkan.']);
    }
}
