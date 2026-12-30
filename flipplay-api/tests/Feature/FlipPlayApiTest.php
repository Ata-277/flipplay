<?php

namespace Tests\Feature;

use App\Models\Media;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class FlipPlayApiTest extends TestCase
{
    use RefreshDatabase;

    private function validMedia(array $override = []): array
    {
        return array_merge([
            'title' => 'Solo Leveling',
            'type' => 'anime',
            'genre' => 'Aksi',
            'aura' => 'energy',
            'total' => 12,
            'rating' => 8.3,
        ], $override);
    }

    public function test_store_media_returns_201(): void
    {
        $this->actingAs(User::factory()->creator()->create(), 'api');
        $this->postJson('/api/creator-studio/media', $this->validMedia())
            ->assertCreated()
            ->assertJsonPath('data.title', 'Solo Leveling')
            ->assertJsonPath('data.unit', 'episode');
    }

    public function test_index_can_search_by_title(): void
    {
        Media::factory()->create(['title' => 'Frieren']);
        Media::factory()->create(['title' => 'Naruto']);

        $this->getJson('/api/media?search=frie')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.title', 'Frieren');
    }

    public function test_show_includes_collectors(): void
    {
        $media = Media::factory()->create();
        $user = User::factory()->create();
        $user->collection()->attach($media->id, ['progress' => 1, 'status' => 'watching']);

        $this->getJson("/api/media/{$media->id}")
            ->assertOk()
            ->assertJsonPath('data.collectors.0.name', $user->name)
            ->assertJsonPath('data.collectors_count', 1);
    }

    public function test_update_and_destroy_media(): void
    {
        $this->actingAs(User::factory()->creator()->create(), 'api');
        $media = Media::factory()->create();

        $this->patchJson("/api/creator-studio/media/{$media->id}", ['rating' => 9.9])
            ->assertOk()
            ->assertJsonPath('data.rating', 9.9);

        $this->deleteJson("/api/creator-studio/media/{$media->id}")->assertOk();
        $this->assertSoftDeleted('media', ['id' => $media->id]);
    }

    public function test_store_with_empty_title_returns_422(): void
    {
        $this->actingAs(User::factory()->creator()->create(), 'api');
        $this->postJson('/api/creator-studio/media', $this->validMedia(['title' => '']))
            ->assertStatus(422)
            ->assertJsonValidationErrors(['title' => 'Judul wajib diisi.']);
    }

    public function test_store_duplicate_title_returns_422(): void
    {
        $this->actingAs(User::factory()->creator()->create(), 'api');
        Media::factory()->create(['title' => 'Solo Leveling']);

        $this->postJson('/api/creator-studio/media', $this->validMedia())
            ->assertStatus(422)
            ->assertJsonValidationErrors(['title' => 'Judul ini sudah ada di FlipPlay.']);
    }

    public function test_show_unknown_media_returns_404(): void
    {
        $this->getJson('/api/media/9999')->assertNotFound()->assertJsonStructure(['message']);
    }

    public function test_add_media_to_collection_then_duplicate_returns_409(): void
    {
        $user = User::factory()->create();
        $this->actingAs($user, 'api');
        $media = Media::factory()->create(['total' => 24]);

        $this->postJson("/api/users/{$user->id}/collection", ['media_id' => $media->id, 'progress' => 5])
            ->assertCreated()
            ->assertJsonPath('data.collection.status', 'watching');

        $this->postJson("/api/users/{$user->id}/collection", ['media_id' => $media->id])
            ->assertStatus(409);
    }

    public function test_update_progress_and_remove_from_collection(): void
    {
        $user = User::factory()->create();
        $this->actingAs($user, 'api');
        $media = Media::factory()->create(['total' => 10]);
        $user->collection()->attach($media->id);

        $this->patchJson("/api/users/{$user->id}/collection/{$media->id}", ['progress' => 99])
            ->assertOk()
            ->assertJsonPath('data.collection.progress', 10)
            ->assertJsonPath('data.collection.status', 'completed');

        $this->getJson("/api/users/{$user->id}")->assertJsonCount(1, 'data.collection');

        $this->deleteJson("/api/users/{$user->id}/collection/{$media->id}")->assertOk();
        $this->deleteJson("/api/users/{$user->id}/collection/{$media->id}")->assertNotFound();
    }

    public function test_add_to_collection_validates_media_id(): void
    {
        $user = User::factory()->create();
        $this->actingAs($user, 'api');

        $this->postJson("/api/users/{$user->id}/collection", ['media_id' => 9999])
            ->assertStatus(422)
            ->assertJsonValidationErrors('media_id');
    }
}
