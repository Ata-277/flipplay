<?php

namespace Tests\Feature;

use App\Models\Media;
use App\Models\Studio;
use App\Models\User;
use Database\Seeders\CreatorSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

// Modul 5: pengujian JWT, middleware, role, upload file, CORS, dan Blade
class CreatorStudioTest extends TestCase
{
    use RefreshDatabase;

    private function png(string $name = 'cover.png'): UploadedFile
    {
        return UploadedFile::fake()->createWithContent($name, base64_decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=='));
    }

    private function media(array $extra = []): array
    {
        return $extra + ['title' => 'Solo Leveling', 'type' => 'anime', 'genre' => 'Aksi', 'aura' => 'energy', 'total' => 12];
    }

    public function test_register_ignores_role(): void
    {
        $this->postJson('/api/auth/register', [
            'name' => 'Budi', 'email' => 'budi@flipplay.test', 'password' => 'kucing naik sepeda', 'role' => 'creator',
        ])->assertCreated()->assertJsonPath('data.role', 'user');
    }

    public function test_register_password_needs_15_characters(): void
    {
        $data = ['name' => 'Budi', 'email' => 'budi@flipplay.test'];

        $this->postJson('/api/auth/register', $data + ['password' => str_repeat('a', 14)])->assertJsonValidationErrors('password');
        $this->postJson('/api/auth/register', $data + ['password' => str_repeat('a', 15)])->assertCreated();
    }

    public function test_sixth_failed_login_is_throttled_per_email(): void
    {
        $this->seed(CreatorSeeder::class);
        $good = ['email' => 'creator@flipplay.test', 'password' => 'password'];

        foreach (range(1, 6) as $i) {
            $this->postJson('/api/auth/login', $good)->assertOk();
        }
        foreach (range(1, 5) as $i) {
            $this->postJson('/api/auth/login', ['password' => 'salah123'] + $good)->assertUnauthorized();
        }

        $this->postJson('/api/auth/login', $good)->assertTooManyRequests()->assertJsonStructure(['message']);
        $this->postJson('/api/auth/login', ['email' => 'lain@flipplay.test'] + $good)->assertUnauthorized();
        $this->postJson('/api/auth/login', ['email' => ['x']] + $good)->assertUnprocessable();

        $this->travel(61)->seconds();
        $this->postJson('/api/auth/login', $good)->assertOk();
    }

    public function test_login_me_logout_then_token_is_rejected(): void
    {
        $this->seed(CreatorSeeder::class);
        $login = ['email' => 'creator@flipplay.test', 'password' => 'password'];

        $this->postJson('/api/auth/login', ['password' => 'salah123'] + $login)->assertUnauthorized();
        $token = $this->postJson('/api/auth/login', $login)->assertOk()->assertJsonPath('data.expires_in', 1800)->json('data.token');

        $this->app['auth']->forgetGuards();
        $this->withToken($token)->getJson('/api/auth/me')->assertOk()->assertJsonPath('data.role', 'creator');
        $this->withToken($token)->postJson('/api/auth/logout')->assertOk();

        $this->app['auth']->forgetGuards();
        $this->withToken($token)->getJson('/api/auth/me')->assertUnauthorized();
    }

    public function test_protected_routes_reject_guest_even_without_accept_header(): void
    {
        $this->get('/api/auth/me')->assertUnauthorized()->assertJsonStructure(['message']);
        $this->post('/api/creator-studio/media')->assertUnauthorized();
        $this->getJson('/api/users')->assertUnauthorized();
        $this->getJson('/api/media')->assertOk();
    }

    public function test_user_role_is_forbidden_on_every_creator_endpoint(): void
    {
        $id = Media::factory()->create()->id;
        $this->actingAs(User::factory()->create()->refresh(), 'api');

        $this->getJson('/api/creator-studio/media')->assertForbidden();
        $this->postJson('/api/creator-studio/media', $this->media())->assertForbidden();
        $this->getJson("/api/creator-studio/media/{$id}")->assertForbidden();
        $this->patchJson("/api/creator-studio/media/{$id}", ['rating' => 1])->assertForbidden();
        $this->deleteJson("/api/creator-studio/media/{$id}")->assertForbidden();
        $this->postJson("/api/creator-studio/media/{$id}/restore")->assertForbidden();
        $this->getJson('/api/users')->assertForbidden();
        $this->getJson('/api/creator-studio/summary')->assertForbidden();
        $this->postJson('/api/creator-studio/studios', ['name' => 'X', 'country' => 'Y'])->assertForbidden();
        $studio = Studio::factory()->create();
        $this->patchJson("/api/creator-studio/studios/{$studio->id}", ['name' => 'X', 'country' => 'Y'])->assertForbidden();
        $this->deleteJson("/api/creator-studio/studios/{$studio->id}")->assertForbidden();
    }

    public function test_creator_manages_studios_and_deleting_one_keeps_its_media(): void
    {
        $this->actingAs(User::factory()->creator()->create(), 'api');
        $url = '/api/creator-studio/studios';

        $id = $this->postJson($url, ['name' => 'Bones', 'country' => 'Jepang'])->assertCreated()->json('data.id');
        $this->postJson($url, ['name' => 'Bones', 'country' => ''])->assertJsonValidationErrors(['name', 'country']);
        $this->patchJson("$url/$id", ['name' => 'Bones', 'country' => 'Korea'])->assertOk()->assertJsonPath('data.country', 'Korea');

        $media = Media::factory()->create(['studio_id' => $id]);
        $this->getJson('/api/studios')->assertJsonPath('data.0.media_count', 1);
        $this->deleteJson("$url/$id")->assertOk();
        $this->assertNull($media->refresh()->studio_id);
    }

    public function test_summary_and_latest_sort(): void
    {
        $old = Media::factory()->create(['rating' => 9]);
        $new = Media::factory()->create(['rating' => null]);
        User::factory()->create()->collection()->attach($old->id);
        $this->actingAs(User::factory()->creator()->create(), 'api');

        $this->getJson('/api/creator-studio/summary')->assertOk()
            ->assertJsonPath('data.media', 2)->assertJsonPath('data.users', 1)->assertJsonPath('data.creators', 1)
            ->assertJsonCount(1, 'data.popular')->assertJsonPath('data.popular.0.collectors_count', 1);
        $this->getJson('/api/creator-studio/media?sort=latest')->assertJsonPath('data.0.id', $new->id);
        $this->getJson('/api/media')->assertJsonPath('data.0.id', $old->id);
    }

    public function test_deleted_title_can_be_added_again(): void
    {
        $this->actingAs(User::factory()->creator()->create(), 'api');
        $url = '/api/creator-studio/media';

        $id = $this->postJson($url, $this->media())->assertCreated()->json('data.id');
        $this->postJson($url, $this->media())->assertJsonValidationErrors('title');
        $this->deleteJson("$url/$id")->assertOk();
        $this->postJson($url, $this->media())->assertCreated();
    }

    public function test_deleted_media_can_be_restored_with_visitor_progress(): void
    {
        $this->actingAs(User::factory()->creator()->create(), 'api');
        $url = '/api/creator-studio/media';
        $media = Media::factory()->create(['title' => 'Solo Leveling', 'total' => 12]);
        $user = User::factory()->create();
        $user->collection()->attach($media->id, ['progress' => 5, 'status' => 'watching']);

        $this->postJson("$url/{$media->id}/restore")->assertNotFound(); // belum dihapus
        $this->deleteJson("$url/{$media->id}")->assertOk();
        $this->assertSame(0, $user->collection()->count());
        $this->postJson("$url/{$media->id}/restore")->assertOk()->assertJsonPath('data.title', 'Solo Leveling');
        $this->assertSame(5, $user->collection()->first()->pivot->progress);

        // Judulnya sudah dipakai lagi: arsip lama dibuang, jadi tidak bisa dikembalikan
        $this->deleteJson("$url/{$media->id}")->assertOk();
        $this->postJson($url, $this->media())->assertCreated();
        $this->postJson("$url/{$media->id}/restore")->assertNotFound()->assertJsonStructure(['message']);
    }

    public function test_patch_rejects_blank_title_but_allows_missing_fields(): void
    {
        $this->actingAs(User::factory()->creator()->create(), 'api');
        $id = Media::factory()->create()->id;

        $this->patchJson("/api/creator-studio/media/{$id}", ['title' => ''])->assertJsonPath('errors.title.0', 'Judul wajib diisi.');
        $this->patchJson("/api/creator-studio/media/{$id}", ['rating' => 7])->assertOk();
    }

    public function test_user_cannot_access_other_users_collection(): void
    {
        $other = User::factory()->create();
        $this->actingAs(User::factory()->create(), 'api');

        $this->getJson("/api/users/{$other->id}/collection")->assertForbidden();
    }

    public function test_public_media_detail_hides_collector_email(): void
    {
        $media = Media::factory()->create();
        User::factory()->create()->collection()->attach($media->id);

        $this->getJson("/api/media/{$media->id}")->assertOk()->assertJsonMissingPath('data.collectors.0.email');
    }

    public function test_cover_upload_replace_and_validation(): void
    {
        Storage::fake('public');
        $this->actingAs(User::factory()->creator()->create(), 'api');
        $url = '/api/creator-studio/media';

        $created = $this->post($url, $this->media(['cover' => $this->png()]))->assertCreated();
        $old = $created->json('data.cover_path');
        Storage::disk('public')->assertExists($old);
        $this->assertStringEndsWith('/storage/'.$old, $created->json('data.cover_url'));

        $new = $this->post($url.'/'.$created->json('data.id'), ['_method' => 'PATCH', 'cover' => $this->png()])
            ->assertOk()->json('data.cover_path');
        Storage::disk('public')->assertExists($new);
        Storage::disk('public')->assertMissing($old);

        $this->post($url, $this->media(['title' => 'A', 'cover' => UploadedFile::fake()->create('x.pdf', 10, 'application/pdf')]))
            ->assertStatus(422)->assertJsonValidationErrors('cover');
        $this->post($url, $this->media(['title' => 'B', 'cover' => $this->png()->size(3000)]))
            ->assertStatus(422)->assertJsonValidationErrors('cover');
    }

    public function test_cors_and_blade_page(): void
    {
        Media::factory()->create(['title' => 'Frieren']);

        $this->getJson('/api/media', ['Origin' => 'http://localhost:5173'])
            ->assertHeader('Access-Control-Allow-Origin', 'http://localhost:5173');
        $this->get('/media')->assertOk()->assertSee('Frieren');
    }

    public function test_tipe_hanya_empat_dan_tipe_lama_ditolak(): void
    {
        $this->actingAs(User::factory()->create(['role' => 'creator']), 'api');

        foreach (['anime', 'donghua', 'c_drama', 'k_drama'] as $type) {
            $this->postJson('/api/creator-studio/media', ['title' => "Judul {$type}", 'type' => $type, 'genre' => 'Romansa', 'aura' => 'binge', 'total' => 16])
                ->assertCreated()->assertJsonPath('data.type', $type)->assertJsonPath('data.unit', 'episode');
        }
        foreach (['drama', 'manga', 'light_novel', 'j_drama'] as $type) {
            $this->postJson('/api/creator-studio/media', ['title' => "Lama {$type}", 'type' => $type, 'genre' => 'Romansa', 'aura' => 'binge', 'total' => 16])
                ->assertUnprocessable()->assertJsonValidationErrors('type');
        }
    }

    public function test_tipe_harus_cocok_dengan_negara_studio(): void
    {
        $this->actingAs(User::factory()->creator()->create(), 'api');
        $url = '/api/creator-studio/media';
        $cocok = ['Jepang' => ['anime'], 'Korea Selatan' => ['k_drama'], 'Tiongkok' => ['donghua', 'c_drama'], 'Amerika' => Media::TYPES];

        foreach ($cocok as $country => $allowed) {
            $studio = Studio::factory()->create(['country' => $country])->id;
            foreach (Media::TYPES as $type) {
                $res = $this->postJson($url, $this->media(['title' => "$country $type", 'type' => $type, 'studio_id' => $studio]));
                in_array($type, $allowed) ? $res->assertCreated() : $res->assertJsonValidationErrors('studio_id');
            }
        }

        // PATCH sebagian: yang tidak dikirim diambil dari data lama
        $jepang = Studio::factory()->create(['country' => 'Jepang'])->id;
        $id = $this->postJson($url, $this->media(['studio_id' => $jepang]))->json('data.id');
        $this->patchJson("$url/$id", ['type' => 'donghua'])->assertJsonValidationErrors('studio_id');
        $this->patchJson("$url/$id", ['rating' => 8])->assertOk();
        $this->patchJson("$url/$id", ['type' => 'donghua', 'studio_id' => null])->assertOk();
    }

    public function test_studio_dan_jumlah_judul_di_cache_ikut_berubah(): void
    {
        $this->actingAs(User::factory()->creator()->create(), 'api');
        $jepang = Studio::factory()->create(['name' => 'Bones', 'country' => 'Jepang'])->id;
        Studio::factory()->create(['name' => 'tvN', 'country' => 'Korea']);

        $this->getJson('/api/studios?type=anime')->assertJsonCount(0, 'data');
        $this->getJson('/api/media/counts')->assertOk()->assertJsonMissingPath('data.anime');

        $id = $this->postJson('/api/creator-studio/media', $this->media(['studio_id' => $jepang]))->json('data.id');
        $this->getJson('/api/studios?type=anime')->assertJsonCount(1, 'data')->assertJsonPath('data.0.name', 'Bones');
        $this->getJson('/api/studios?type=k_drama')->assertJsonCount(0, 'data');
        $this->getJson('/api/studios')->assertJsonCount(2, 'data');
        $this->getJson('/api/media/counts')->assertJsonPath('data.anime', 1);

        $this->patchJson("/api/creator-studio/studios/$jepang", ['name' => 'Bones Film', 'country' => 'Jepang'])->assertOk();
        $this->getJson('/api/studios?type=anime')->assertJsonPath('data.0.name', 'Bones Film');

        $this->deleteJson("/api/creator-studio/media/$id")->assertOk();
        $this->getJson('/api/studios?type=anime')->assertJsonCount(0, 'data');
        $this->postJson("/api/creator-studio/media/$id/restore")->assertOk();
        $this->getJson('/api/studios?type=anime')->assertJsonCount(1, 'data');
        $this->getJson('/api/studios?type=drama')->assertUnprocessable();
    }

    public function test_jumlah_query_tidak_ikut_jumlah_judul(): void
    {
        $user = User::factory()->creator()->create();
        $this->actingAs($user, 'api');
        $isi = fn () => Media::factory()->count(5)->create(['type' => 'anime', 'studio_id' => fn () => Studio::factory()])->each(fn ($m) => $m->users()->attach($user));
        $hitung = function (string $url) {
            \Illuminate\Support\Facades\DB::flushQueryLog();
            \Illuminate\Support\Facades\DB::enableQueryLog();
            $this->getJson($url)->assertOk();

            return count(\Illuminate\Support\Facades\DB::getQueryLog());
        };
        $urls = ['/api/media?per_page=50', "/api/users/{$user->id}/collection", "/api/users/{$user->id}", '/api/users', '/api/creator-studio/summary'];

        $isi();
        $awal = array_map($hitung, $urls);
        $isi();
        $this->assertSame($awal, array_map($hitung, $urls));
    }
}
