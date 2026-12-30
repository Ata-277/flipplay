<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\DatabaseMigrations;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

// Tanpa transaksi (bukan RefreshDatabase): SQLite membuat ulang tabel, dan di dalam transaksi isi rak ikut terhapus
class MediaTypeMigrationTest extends TestCase
{
    use DatabaseMigrations;

    public function test_migration_memindah_tipe_lama_dan_memotong_progres(): void
    {
        $migration = require database_path('migrations/2026_12_23_000001_change_media_types.php');
        $migration->down();
        $user = User::factory()->create();
        $row = fn (string $title, string $type, int $total) => DB::table('media')->insertGetId(['title' => $title, 'type' => $type, 'genre' => 'Aksi', 'aura' => 'energy', 'total' => $total]);
        $manga = $row('Chainsaw Man', 'manga', 190);
        $drama = $row('Queen of Tears', 'drama', 16);
        $user->collection()->attach($manga, ['progress' => 100, 'status' => 'watching']);
        $user->collection()->attach($drama, ['progress' => 9, 'status' => 'watching']);
        $migration->up();

        $this->assertDatabaseHas('media', ['id' => $manga, 'type' => 'anime', 'total' => 12]);
        $this->assertDatabaseHas('media', ['id' => $drama, 'type' => 'k_drama', 'total' => 16]);
        $this->assertDatabaseHas('media_user', ['media_id' => $manga, 'progress' => 12, 'status' => 'completed']);
        $this->assertDatabaseHas('media_user', ['media_id' => $drama, 'progress' => 9, 'status' => 'watching']);
    }
}
