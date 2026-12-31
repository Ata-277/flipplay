<?php

namespace Tests\Feature;

use App\Models\Media;
use App\Models\Review;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

// UAP: fitur ulasan
class ReviewTest extends TestCase
{
    use RefreshDatabase;

    public function test_tulis_lihat_ubah_hapus(): void
    {
        $user = User::factory()->create(['name' => 'Nisa']);
        $url = '/api/media/'.Media::factory()->create()->id.'/reviews';
        $this->actingAs($user, 'api');

        // user_id kiriman diabaikan: pemilik selalu dari token
        $id = $this->postJson($url, ['content' => '  Ceritanya bagus banget  ', 'user_id' => 999])->assertCreated()->json('data.id');
        $this->assertDatabaseHas('reviews', ['id' => $id, 'user_id' => $user->id, 'content' => 'Ceritanya bagus banget']);
        $this->getJson($url)->assertOk()->assertJsonCount(1, 'data')->assertJsonPath('data.0.user_name', 'Nisa');

        $this->patchJson("/api/reviews/$id", ['content' => 'Ternyata akhirnya kurang seru'])->assertOk();
        $this->getJson($url)->assertJsonPath('data.0.content', 'Ternyata akhirnya kurang seru');

        $this->deleteJson("/api/reviews/$id")->assertOk();
        $this->getJson($url)->assertJsonCount(0, 'data');
        $this->postJson($url, ['content' => 'Mengulas lagi boleh'])->assertCreated();
    }

    public function test_isi_10_sampai_500_karakter_dan_tidak_dobel(): void
    {
        $url = '/api/media/'.Media::factory()->create()->id.'/reviews';
        $this->actingAs(User::factory()->create(), 'api');

        foreach (['', '               ', str_repeat('a', 9), '  '.str_repeat('a', 9).'  ', str_repeat('a', 501)] as $isi) {
            $this->postJson($url, ['content' => $isi])->assertJsonValidationErrors('content');
        }
        $id = $this->postJson($url, ['content' => str_repeat('a', 10)])->assertCreated()->json('data.id');
        $this->postJson($url, ['content' => 'Ulasan kedua ditolak'])->assertConflict();
        $this->patchJson("/api/reviews/$id", ['content' => '   '])->assertJsonValidationErrors('content');
        $this->patchJson("/api/reviews/$id", ['content' => str_repeat('a', 500)])->assertOk();
        $this->assertSame(1, Review::count());
    }

    public function test_hanya_pemilik_yang_mengubah_dan_menghapus(): void
    {
        $media = Media::factory()->create();
        $review = $media->reviews()->create(['user_id' => User::factory()->create()->id, 'content' => 'Punya orang lain']);

        $this->getJson("/api/media/{$media->id}/reviews")->assertOk()->assertJsonCount(1, 'data');
        $this->postJson("/api/media/{$media->id}/reviews", ['content' => 'Belum masuk akun'])->assertUnauthorized();
        $this->deleteJson("/api/reviews/{$review->id}")->assertUnauthorized();

        $this->actingAs(User::factory()->create(), 'api');
        $this->patchJson("/api/reviews/{$review->id}", ['content' => 'Diganti orang lain'])->assertForbidden()->assertExactJson(['message' => 'Ini bukan ulasanmu.']);
        $this->deleteJson("/api/reviews/{$review->id}")->assertForbidden();
        $this->assertSame('Punya orang lain', $review->refresh()->content);
    }
}
