<?php

namespace App\Models;

use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use PHPOpenSourceSaver\JWTAuth\Contracts\JWTSubject;

// [JWT] Modul 5 (2.1 Konfigurasi JWT): model User menjadi subject token
class User extends Authenticatable implements JWTSubject
{
    use HasFactory, Notifiable;

    // [RBAC] Modul 5 (3.4 Otorisasi Berbasis Role): role tidak masuk $fillable
    protected $fillable = [
        'name',
        'email',
        'password',
    ];

    protected $hidden = [
        'password',
        'remember_token',
    ];

    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
        ];
    }

    public function getJWTIdentifier(): mixed
    {
        return $this->getKey();
    }

    public function getJWTCustomClaims(): array
    {
        return [];
    }

    public function collection(): BelongsToMany
    {
        return $this->belongsToMany(Media::class)
            ->withPivot(['progress', 'status'])
            ->withTimestamps();
    }
}
