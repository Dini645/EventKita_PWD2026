<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Event;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        User::create(['name' => 'Admin EventKita', 'email' => 'admin@eventkita.test', 'password_hash' => Hash::make('password123'), 'role' => 'admin']);
        User::create(['name' => 'Dini', 'email' => 'dini@eventkita.test', 'password_hash' => Hash::make('password123'), 'role' => 'user']);

        $cats = collect(['Seminar', 'Workshop', 'Lomba', 'Komunitas'])->mapWithKeys(fn ($n) => [$n => Category::create(['name' => $n])]);

        $rows = [
            ['Seminar', 'Seminar Teknologi AI 2026', 'Membahas tren AI dan peluang karier bagi mahasiswa informatika.', 'Aula Kampus 4 UAD, Yogyakarta', '+10 days', 150],
            ['Workshop', 'Workshop Laravel & REST API', 'Praktik membangun REST API dengan Laravel dan JWT dari nol.', 'Lab Komputer FTI', '+17 days', 40],
            ['Lomba', 'Hackathon Kampus Nusantara', 'Lomba 24 jam membuat solusi digital untuk UMKM.', 'Gedung Serbaguna', '+30 days', 100],
            ['Komunitas', 'Kopdar Developer Jogja', 'Temu komunitas pengembang web dan berbagi pengalaman.', 'Kedai Kopi Malioboro', '+5 days', 60],
        ];
        foreach ($rows as [$c, $title, $desc, $loc, $when, $quota]) {
            Event::create([
                'category_id' => $cats[$c]->id, 'title' => $title, 'description' => $desc,
                'location' => $loc, 'event_date' => now()->modify($when)->setTime(9, 0), 'quota' => $quota, 'status' => 'open',
            ]);
        }
    }
}
