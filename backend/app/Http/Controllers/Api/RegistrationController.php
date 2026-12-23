<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Event;
use App\Models\Registration;
use App\Services\ActivityLogger;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

/** Mengurus riwayat, pendaftaran, dan pembatalan pendaftaran event. */
class RegistrationController extends Controller
{
    /** Riwayat pendaftaran milik user yang sedang login, terbaru di atas. */
    public function mine(Request $r)
    {
        // with() ikut mengambil data event dan kategorinya sekaligus
        $rows = Registration::with('event.category')->where('user_id', $r->user()->id)->latest('created_at')->get();
        return response()->json(['data' => $rows]);
    }

    /** Mendaftarkan user ke sebuah event. */
    public function store(Request $r, Event $event)
    {
        $userId = $r->user()->id;

        // Transaksi: pemeriksaan dan penyimpanan dijalankan sebagai satu kesatuan
        $result = DB::transaction(function () use ($event, $userId) {
            // Kunci baris event agar kuota tidak terlampaui saat banyak yang mendaftar bersamaan
            $e = Event::whereKey($event->id)->lockForUpdate()->first();

            // 409 = permintaan bentrok dengan aturan
            if ($e->status !== 'open') return [409, 'Pendaftaran untuk event ini sudah ditutup.'];
            if ($e->event_date->isPast()) return [409, 'Event sudah berlalu.'];
            if (Registration::where('user_id', $userId)->where('event_id', $e->id)->exists()) return [409, 'Kamu sudah terdaftar di event ini.'];
            if ($e->registrations()->count() >= $e->quota) return [409, 'Kuota event sudah penuh.'];

            // Semua syarat terpenuhi, simpan pendaftaran
            return [201, Registration::create(['user_id' => $userId, 'event_id' => $e->id])];
        });

        // Pisahkan kode status dan isi hasilnya
        [$code, $payload] = $result;
        if ($code !== 201) return response()->json(['message' => $payload], $code);

        ActivityLogger::log($userId, 'registration_create', "Daftar event #{$event->id}: {$event->title}", $r);
        return response()->json(['data' => $payload->load('event.category')], 201);
    }

    /** Membatalkan pendaftaran milik user sendiri. */
    public function destroy(Request $r, Event $event)
    {
        // Filter user_id memastikan pendaftaran orang lain tidak bisa dihapus
        $deleted = Registration::where('user_id', $r->user()->id)->where('event_id', $event->id)->delete();
        if (!$deleted) return response()->json(['message' => 'Kamu belum terdaftar di event ini.'], 404);

        ActivityLogger::log($r->user()->id, 'registration_cancel', "Batal daftar event #{$event->id}: {$event->title}", $r);
        return response()->json(['message' => 'Pendaftaran dibatalkan.']);
    }
}