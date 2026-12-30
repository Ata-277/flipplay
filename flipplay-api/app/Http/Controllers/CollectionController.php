<?php

namespace App\Http\Controllers;

use App\Http\Requests\CollectionRequest;
use App\Http\Resources\MediaResource;
use App\Models\Media;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\DB;

class CollectionController extends Controller
{
    public function index(Request $request, User $user): AnonymousResourceCollection
    {
        $items = $user->collection()
            ->with('studio')
            ->when($request->query('status'), fn ($q, $status) => $q->wherePivot('status', $status))
            ->orderByPivot('updated_at', 'desc')
            ->get();

        return MediaResource::collection($items);
    }

    public function store(CollectionRequest $request, User $user): JsonResponse
    {
        $media = Media::findOrFail($request->integer('media_id'));
        $progress = min($request->integer('progress'), $media->total);

        if ($user->collection()->whereKey($media->id)->exists()) {
            return response()->json([
                'message' => "\"{$media->title}\" sudah ada di rak {$user->name}.",
            ], 409);
        }

        $user->collection()->attach($media->id, [
            'progress' => $progress,
            'status' => $this->statusFor($progress, $media->total),
        ]);

        $added = $user->collection()->whereKey($media->id)->with('studio')->first();

        return (new MediaResource($added))
            ->additional(['message' => "\"{$media->title}\" masuk ke rak {$user->name}."])
            ->response()
            ->setStatusCode(201);
    }

    public function update(CollectionRequest $request, User $user, Media $media): JsonResponse
    {
        $result = DB::transaction(function () use ($request, $user, $media) {
            $row = DB::table('media_user')
                ->where('user_id', $user->id)
                ->where('media_id', $media->id)
                ->lockForUpdate()
                ->first();

            if (! $row) {
                return null;
            }

            $progress = min($request->integer('progress'), $media->total);
            $user->collection()->updateExistingPivot($media->id, [
                'progress' => $progress,
                'status' => $this->statusFor($progress, $media->total),
            ]);

            return $user->collection()->whereKey($media->id)->with('studio')->first();
        });

        if (! $result) {
            return response()->json(['message' => "\"{$media->title}\" belum ada di rak {$user->name}."], 404);
        }

        return (new MediaResource($result))
            ->additional(['message' => 'Progres diperbarui.'])
            ->response();
    }

    public function destroy(User $user, Media $media): JsonResponse
    {
        $removed = $user->collection()->detach($media->id);

        if ($removed === 0) {
            return response()->json(['message' => "\"{$media->title}\" tidak ada di rak {$user->name}."], 404);
        }

        return response()->json(['message' => "\"{$media->title}\" dihapus dari rak {$user->name}."]);
    }

    private function statusFor(int $progress, int $total): string
    {
        return match (true) {
            $progress === 0 => 'plan',
            $progress >= $total => 'completed',
            default => 'watching',
        };
    }
}
