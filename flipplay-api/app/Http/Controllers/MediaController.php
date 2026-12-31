<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreMediaRequest;
use App\Http\Resources\MediaResource;
use App\Models\Media;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Storage;

class MediaController extends Controller
{
    public function index(Request $request): AnonymousResourceCollection
    {
        $media = Media::query()
            ->with('studio')
            ->withCount('users')
            ->search($request->query('search'))
            ->ofType($request->query('type'))
            ->aura($request->query('aura'))
            ->when($request->query('sort') === 'latest', fn ($q) => $q->latest('id'))
            ->orderByDesc('rating')
            ->paginate(min((int) $request->query('per_page', 10), 50))
            ->withQueryString();

        return MediaResource::collection($media);
    }

    // Jumlah judul tiap dunia dalam satu query, untuk halaman depan
    public function counts(): JsonResponse
    {
        return response()->json(['data' => Cache::remember('media.counts', 600, fn () => Media::toBase()
            ->selectRaw('type, count(*) as jumlah')->groupBy('type')->pluck('jumlah', 'type')->all())]);
    }

    public function store(StoreMediaRequest $request): JsonResponse
    {
        $data = Arr::except($request->validated(), 'cover');

        // [FILE UPLOAD] Modul 5 (4.3 File Upload): file disimpan di disk public
        if ($request->hasFile('cover')) {
            $data['cover_path'] = $request->file('cover')->store('covers', 'public');
        }

        $this->freeTitle($data['title']);
        $media = Media::create($data);

        return (new MediaResource($media->load('studio')))
            ->additional(['message' => 'Media berhasil ditambahkan.'])
            ->response()
            ->setStatusCode(201);
    }

    public function show(Media $media): MediaResource
    {
        return new MediaResource($media->load(['studio', 'users'])->loadCount('users'));
    }

    public function update(StoreMediaRequest $request, Media $media): MediaResource
    {
        $data = Arr::except($request->validated(), 'cover');
        $oldCover = $media->cover_path;

        // [FILE UPLOAD] Modul 5 (4.3 File Upload): cover baru menggantikan file lama
        if ($request->hasFile('cover')) {
            $data['cover_path'] = $request->file('cover')->store('covers', 'public');
        }

        $this->freeTitle($data['title'] ?? null);
        $media->update($data);

        if ($oldCover && $oldCover !== $media->cover_path) {
            Storage::disk('public')->delete($oldCover);
        }

        return (new MediaResource($media->load('studio')))
            ->additional(['message' => 'Media berhasil diperbarui.']);
    }

    public function destroy(Media $media): JsonResponse
    {
        $media->delete();

        return response()->json(['message' => "Media \"{$media->title}\" berhasil dihapus."]);
    }

    // Hapus memakai soft delete, jadi judul dan isi rak pengunjung masih ada dan bisa dikembalikan
    public function restore(int $id): MediaResource|JsonResponse
    {
        $media = Media::onlyTrashed()->find($id);
        if (! $media) {
            return response()->json(['message' => 'Judul ini tidak bisa dikembalikan lagi.'], 404);
        }

        $media->restore();

        return (new MediaResource($media->load('studio')))
            ->additional(['message' => "Media \"{$media->title}\" dikembalikan."]);
    }

    // Judul yang pernah dihapus boleh dipakai lagi. Arsip lamanya dibuang karena kolom title unik di database
    private function freeTitle(?string $title): void
    {
        Media::onlyTrashed()->where('title', $title)->get()->each->forceDelete();
    }
}
