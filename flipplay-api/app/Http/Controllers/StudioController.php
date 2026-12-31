<?php

namespace App\Http\Controllers;

use App\Http\Requests\StudioRequest;
use App\Http\Resources\MediaResource;
use App\Http\Resources\StudioResource;
use App\Models\Media;
use App\Models\Studio;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\Cache;
use Illuminate\Validation\Rule;

class StudioController extends Controller
{
    // ?type=anime: hanya studio yang punya judul di dunia itu. Studio jarang berubah, jadi disimpan 10 menit
    public function index(Request $request): JsonResponse
    {
        $request->validate(['type' => ['nullable', Rule::in(Media::TYPES)]]);
        $type = $request->query('type');

        return response()->json(['data' => Cache::remember("studios.{$type}", 600, fn () => StudioResource::collection(
            Studio::withCount('media')
                ->when($type, fn ($q) => $q->whereHas('media', fn ($m) => $m->ofType($type)))
                ->orderBy('name')
                ->get()
        )->resolve())]);
    }

    public function media(Studio $studio): AnonymousResourceCollection
    {
        return MediaResource::collection($studio->media()->with('studio')->get());
    }

    // [RBAC] Modul 6 (Demo Creator Studio): tambah, ubah, dan hapus studio khusus creator
    public function store(StudioRequest $request): JsonResponse
    {
        return (new StudioResource(Studio::create($request->validated())))
            ->additional(['message' => 'Studio berhasil ditambahkan.'])
            ->response()
            ->setStatusCode(201);
    }

    public function update(StudioRequest $request, Studio $studio): StudioResource
    {
        $studio->update($request->validated());

        return (new StudioResource($studio))->additional(['message' => 'Studio berhasil diperbarui.']);
    }

    // Judul milik studio ini tidak ikut terhapus, studio_id-nya jadi null (nullOnDelete di migration)
    public function destroy(Studio $studio): JsonResponse
    {
        $studio->delete();

        return response()->json(['message' => "Studio \"{$studio->name}\" berhasil dihapus."]);
    }
}
