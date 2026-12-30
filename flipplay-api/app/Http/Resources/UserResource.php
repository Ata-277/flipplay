<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class UserResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            // [PROTEKSI ROUTE] Modul 5 (3.2 Public dan Protected Route): email disembunyikan saat tampil sebagai kolektor di route publik
            'email' => $this->when(! $this->resource->relationLoaded('pivot'), $this->email),
            'role' => $this->when(! $this->resource->relationLoaded('pivot'), $this->role),
            'collection_count' => $this->whenCounted('collection'),
            'collection' => MediaResource::collection($this->whenLoaded('collection')),
            'progress' => $this->whenPivotLoaded('media_user', fn () => $this->pivot->progress),
            'status' => $this->whenPivotLoaded('media_user', fn () => $this->pivot->status),
        ];
    }
}
