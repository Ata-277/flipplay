<?php

namespace Database\Seeders;

use App\Models\Media;
use App\Models\Studio;
use App\Models\User;
use Illuminate\Database\Seeder;

class FlipPlaySeeder extends Seeder
{
    public function run(): void
    {
        $studios = collect([
            'Madhouse' => 'Jepang', 'MAPPA' => 'Jepang', 'Toei Animation' => 'Jepang', 'Studio Bind' => 'Jepang',
            'Studio Dragon' => 'Korea', 'Tencent Video' => 'China', 'Haoliners' => 'China',
        ])->map(fn (string $country, string $name) => Studio::updateOrCreate(['name' => $name], ['country' => $country]));

        $data = [
            ['Frieren: Beyond Journey\'s End', 'anime', 'Fantasi', 'melancholy', 28, 9.3, 'Madhouse', 'Penyihir elf melanjutkan perjalanan setelah pesta kemenangan berakhir, belajar memahami manusia yang dulu menemaninya.'],
            ['Jujutsu Kaisen', 'anime', 'Aksi', 'energy', 47, 8.6, 'MAPPA', 'Siswa SMA menelan jari kutukan dan masuk ke dunia penyihir jujutsu.'],
            ['One Piece', 'anime', 'Petualangan', 'binge', 1100, 8.9, 'Toei Animation', 'Bajak laut bertopi jerami berlayar mencari harta karun legendaris.'],
            ['Mushoku Tensei', 'anime', 'Isekai', 'isekai', 48, 8.4, 'Studio Bind', 'Pria pengangguran bereinkarnasi di dunia sihir dan memulai hidup baru.'],
            ['Queen of Tears', 'k_drama', 'Romansa', 'melancholy', 16, 8.7, 'Studio Dragon', 'Pasangan konglomerat di ambang perceraian diuji oleh krisis keluarga.'],
            ['Chainsaw Man', 'anime', 'Aksi', 'energy', 12, 8.8, 'MAPPA', 'Pemuda miskin menyatu dengan iblis gergaji dan bekerja sebagai pemburu iblis.'],
            ['Vinland Saga', 'anime', 'Sejarah', 'melancholy', 48, 9.0, null, 'Kisah balas dendam Thorfinn di era Viking yang berubah menjadi pencarian makna damai.'],
            ['Re:Zero', 'anime', 'Isekai', 'isekai', 85, 8.5, null, 'Subaru terlempar ke dunia lain dan bisa kembali dari kematian.'],
            ['Mo Dao Zu Shi', 'donghua', 'Fantasi', 'melancholy', 15, 8.4, 'Tencent Video', 'Wei Wuxian hidup lagi di tubuh orang lain dan menyelidiki kasus aneh bersama Lan Wangji.'],
            ['Hidden Love', 'c_drama', 'Romansa', 'melancholy', 25, 8.5, 'Tencent Video', 'Sang Zhi diam-diam menyukai teman kakaknya sejak masih sekolah.'],
            ['Link Click', 'donghua', 'Misteri', 'binge', 11, 8.7, 'Haoliners', 'Dua pemilik studio foto masuk ke dalam foto untuk menyelesaikan urusan pelanggan.'],
        ];

        foreach ($data as [$title, $type, $genre, $aura, $total, $rating, $studio, $synopsis]) {
            $media = Media::withTrashed()->updateOrCreate(
                ['title' => $title],
                compact('type', 'genre', 'aura', 'total', 'rating', 'synopsis') + [
                    'studio_id' => $studio ? $studios[$studio]->id : null,
                ],
            );
            if ($media->trashed()) {
                $media->restore();
            }
        }

        if (Media::withTrashed()->count() < 17) {
            Media::factory(6)->create();
        }

        $alif = User::firstOrCreate(['email' => 'alif@flipplay.test'], ['name' => 'Alif', 'password' => 'password']);
        $nisa = User::firstOrCreate(['email' => 'nisa@flipplay.test'], ['name' => 'Nisa', 'password' => 'password']);

        $find = fn (string $title) => Media::where('title', $title)->value('id');
        $alif->collection()->syncWithoutDetaching([
            $find('Jujutsu Kaisen') => ['progress' => 24, 'status' => 'watching'],
            $find('Chainsaw Man') => ['progress' => 12, 'status' => 'completed'],
            $find('Re:Zero') => ['progress' => 0, 'status' => 'plan'],
        ]);
        $nisa->collection()->syncWithoutDetaching([
            $find('Frieren: Beyond Journey\'s End') => ['progress' => 28, 'status' => 'completed'],
            $find('Queen of Tears') => ['progress' => 9, 'status' => 'watching'],
        ]);
    }
}
