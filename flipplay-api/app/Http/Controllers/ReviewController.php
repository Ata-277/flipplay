<?php

namespace App\Http\Controllers;

use App\Http\Requests\ReviewRequest;
use App\Http\Resources\ReviewResource;
use App\Models\Media;
use App\Models\Review;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

// [REVIEW] UAP: lihat, tambah, ubah, dan hapus ulasan
class ReviewController extends Controller
{
    // Semua orang boleh melihat. with('user') mengambil nama penulisnya sekaligus
    public function index(Media $media): AnonymousResourceCollection
    {
        return ReviewResource::collection($media->reviews()->with('user')->latest('id')->get());
    }

    public function store(ReviewRequest $request, Media $media): JsonResponse
    {
        $userId = $request->user()->id; // dari token, bukan dari isian form

        if ($media->reviews()->where('user_id', $userId)->exists()) {
            return response()->json(['message' => 'Kamu sudah mengulas judul ini. Ubah ulasan yang lama saja.'], 409);
        }

        $review = $media->reviews()->create(['user_id' => $userId, 'content' => $request->validated('content')]);

        return (new ReviewResource($review))
            ->additional(['message' => 'Ulasanmu tersimpan.'])
            ->response()
            ->setStatusCode(201);
    }

    public function update(ReviewRequest $request, Review $review): ReviewResource
    {
        $this->ownerOnly($review);
        $review->update($request->validated());

        return (new ReviewResource($review))->additional(['message' => 'Ulasanmu diperbarui.']);
    }

    public function destroy(Review $review): JsonResponse
    {
        $this->ownerOnly($review);
        $review->delete();

        return response()->json(['message' => 'Ulasanmu dihapus.']);
    }

    // Selain pemilik ulasan dibalas 403
    private function ownerOnly(Review $review): void
    {
        abort_if($review->user_id !== auth('api')->id(), response()->json(['message' => 'Ini bukan ulasanmu.'], 403));
    }
}
