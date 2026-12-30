<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class MediaResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'title' => $this->title,
            'type' => $this->type,
            'genre' => $this->genre,
            'aura' => $this->aura,
            'total' => $this->total,
            'unit' => $this->unit,
            'synopsis' => $this->synopsis,
            'rating' => $this->rating,
            // [FILE UPLOAD] Modul 5 (4.2 Public Storage): URL publik file lewat symlink public/storage
            'cover_url' => $this->cover_path ? asset('storage/'.$this->cover_path) : $this->cover_url,
            'cover_path' => $this->cover_path,
            'studio' => new StudioResource($this->whenLoaded('studio')),
            'collectors_count' => $this->whenCounted('users'),
            'collectors' => UserResource::collection($this->whenLoaded('users')),
            'collection' => $this->whenPivotLoaded('media_user', fn () => [
                'progress' => $this->pivot->progress,
                'status' => $this->pivot->status,
                'percent' => (int) round($this->pivot->progress / max(1, $this->total) * 100),
                'added_at' => $this->pivot->created_at?->toIso8601String(),
            ]),
            'created_at' => $this->created_at?->toIso8601String(),
        ];
    }
}
