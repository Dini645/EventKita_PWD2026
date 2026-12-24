
<?php

// Menentukan namespace untuk class seeder
namespace Database\Seeders;

// Mengimpor model yang digunakan
use App\Models\Category;
use App\Models\Event;
use App\Models\User;

// Mengimpor class Seeder Laravel
use Illuminate\Database\Seeder;

// Mengimpor Hash untuk mengenkripsi password
use Illuminate\Support\Facades\Hash;

// Class DatabaseSeeder digunakan untuk mengisi data awal database
class DatabaseSeeder extends Seeder
{
    // Fungsi utama yang dijalankan ketika seeder dipanggil
    public function run(): void
    {
        // Membuat atau memperbarui akun Admin EventKita
        User::updateOrCreate(
            // Email digunakan untuk mencari akun berdasarkan email
            ['email' => 'admin@eventkita.test'],
            [
                'name' => 'Admin EventKita',

                // Password dienkripsi menggunakan Hash
                'password_hash' => Hash::make('password123'),

                // Menentukan peran sebagai admin
                'role' => 'admin'
            ]
        );

        // Membuat atau memperbarui akun pengguna Dini
        User::updateOrCreate(
            ['email' => 'dini@eventkita.test'],
            [
                'name' => 'Dini',
                'password_hash' => Hash::make('password123'),
                'role' => 'user'
            ]
        );

        // Menyiapkan daftar kategori event
        $categories = [];

        // Melakukan perulangan untuk membuat empat kategori
        foreach (['Seminar', 'Workshop', 'Lomba', 'Komunitas'] as $name) {

            // Membuat kategori jika belum tersedia
            // Jika sudah ada, kategori yang lama akan digunakan
            $categories[$name] = Category::firstOrCreate(
                ['name' => $name]
            );
        }

        // Menyimpan daftar 10 data event
        // Setiap event memiliki kategori, judul, deskripsi,
        // lokasi, jumlah hari sebelum acara, dan kuota peserta
        $events = [
            [
                'Seminar',
                'Seminar Teknologi AI 2026',
                'Membahas perkembangan Artificial Intelligence, teknologi masa depan, dan peluang karier di bidang AI.',
                'Aula Kampus 4 UAD, Yogyakarta',
                10,
                150
            ],
            [
                'Workshop',
                'Workshop Laravel & REST API',
                'Belajar membuat REST API menggunakan Laravel mulai dari dasar hingga implementasi autentikasi.',
                'Lab Komputer FTI',
                17,
                40
            ],
            [
                'Lomba',
                'Hackathon Kampus Nusantara',
                'Kompetisi membuat aplikasi digital inovatif untuk membantu menyelesaikan permasalahan UMKM.',
                'Gedung Serbaguna UAD',
                30,
                100
            ],
            [
                'Komunitas',
                'Kopdar Developer Jogja',
                'Pertemuan komunitas programmer untuk berbagi pengalaman, berdiskusi, dan memperluas relasi.',
                'Kedai Kopi Malioboro',
                5,
                60
            ],
            [
                'Seminar',
                'Seminar Cyber Security',
                'Mengenal keamanan jaringan, ancaman siber, perlindungan data, dan cara menjaga keamanan informasi.',
                'Auditorium Kampus UAD',
                12,
                120
            ],
            [
                'Workshop',
                'Workshop UI/UX Design',
                'Pelatihan merancang tampilan aplikasi yang menarik, mudah digunakan, dan nyaman bagi pengguna.',
                'Ruang Multimedia FTI',
                20,
                35
            ],
            [
                'Lomba',
                'Lomba Web Design Competition',
                'Kompetisi desain dan pengembangan website kreatif dengan tema teknologi dan pendidikan.',
                'Laboratorium Informatika',
                25,
                50
            ],
            [
                'Komunitas',
                'Gathering Komunitas Fotografi',
                'Kegiatan berkumpul bersama pecinta fotografi untuk belajar teknik pengambilan gambar dan berbagi karya.',
                'Taman Pintar Yogyakarta',
                8,
                45
            ],
            [
                'Seminar',
                'Seminar Digital Marketing',
                'Mempelajari strategi pemasaran digital, pemanfaatan media sosial, dan pengembangan bisnis online.',
                'Ruang Seminar FTI',
                15,
                100
            ],
            [
                'Workshop',
                'Workshop Android Development',
                'Belajar membuat aplikasi Android sederhana dengan memahami dasar pengembangan aplikasi mobile.',
                'Lab Komputer Kampus',
                22,
                40
            ],
        ];

        // Melakukan perulangan untuk memasukkan setiap event ke database
        foreach ($events as $event) {

            // Membuat data event baru menggunakan model Event
            Event::create([

                // Mengambil ID kategori sesuai kategori event
                'category_id' => $categories[$event[0]]->id,

                // Mengisi judul event
                'title' => $event[1],

                // Mengisi deskripsi kegiatan
                'description' => $event[2],

                // Mengisi lokasi pelaksanaan event
                'location' => $event[3],

                // Menentukan tanggal event berdasarkan jumlah hari
                // dari tanggal sekarang, dengan waktu mulai pukul 09.00
                'event_date' => now()
                    ->addDays($event[4])
                    ->setTime(9, 0),

                // Mengatur jumlah kuota peserta
                'quota' => $event[5],

                // Menentukan status event sebagai terbuka
                'status' => 'open',
            ]);
        }
    }
}
