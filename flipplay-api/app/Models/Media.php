<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class Media extends Model
{
    use HasFactory, SoftDeletes;

    public const TYPES = ['anime', 'donghua', 'c_drama', 'k_drama'];

    // Tipe yang boleh dipakai studio dari tiap negara. Kuncinya dicari di dalam nama negara, jadi "Korea Selatan" juga kena
    public const COUNTRY_TYPES = [
        'jepang' => ['anime'], 'japan' => ['anime'],
        'korea' => ['k_drama'],
        'tiongkok' => ['donghua', 'c_drama'], 'china' => ['donghua', 'c_drama'], 'cina' => ['donghua', 'c_drama'],
    ];

    public const AURAS = ['energy', 'melancholy', 'binge', 'isekai'];

    protected $table = 'media';

    protected $fillable = [
        'studio_id', 'title', 'type', 'genre', 'aura', 'total', 'synopsis', 'rating', 'cover_url', 'cover_path',
    ];

    // Daftar studio dan jumlah judul disimpan di cache, jadi dibuang tiap kali judul berubah
    protected static function booted(): void
    {
        static::saved(fn () => Studio::forgetCache());
        static::deleted(fn () => Studio::forgetCache());
    }

    protected function casts(): array
    {
        return [
            'total' => 'integer',
            'rating' => 'float',
        ];
    }

    public function studio(): BelongsTo
    {
        return $this->belongsTo(Studio::class);
    }

    // [REVIEW] UAP: satu media punya banyak ulasan
    public function reviews(): HasMany
    {
        return $this->hasMany(Review::class);
    }

    public function users(): BelongsToMany
    {
        return $this->belongsToMany(User::class)
            ->withPivot(['progress', 'status'])
            ->withTimestamps();
    }

    protected function title(): Attribute
    {
        return Attribute::make(
            set: fn (string $value) => preg_replace('/\s+/', ' ', trim($value)),
        );
    }

    protected function unit(): Attribute
    {
        return Attribute::make(get: fn () => 'episode');
    }

    public function scopeSearch(Builder $query, ?string $keyword): Builder
    {
        return $query->when($keyword, fn (Builder $q) => $q->where('title', 'like', "%{$keyword}%"));
    }

    public function scopeOfType(Builder $query, ?string $type): Builder
    {
        return $query->when($type, fn (Builder $q) => $q->where('type', $type));
    }

    public function scopeAura(Builder $query, ?string $aura): Builder
    {
        return $query->when($aura, fn (Builder $q) => $q->where('aura', $aura));
    }
}
