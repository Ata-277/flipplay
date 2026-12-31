<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Facades\Cache;

class Studio extends Model
{
    use HasFactory;

    protected $fillable = ['name', 'country'];

    protected static function booted(): void
    {
        static::saved(fn () => static::forgetCache());
        static::deleted(fn () => static::forgetCache());
    }

    public static function forgetCache(): void
    {
        Cache::deleteMultiple(['media.counts', 'studios.', ...array_map(fn ($type) => "studios.{$type}", Media::TYPES)]);
    }

    public function media(): HasMany
    {
        return $this->hasMany(Media::class);
    }
}
