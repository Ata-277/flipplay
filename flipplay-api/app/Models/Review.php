<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

// [REVIEW] UAP: satu ulasan milik satu pengguna untuk satu media
class Review extends Model
{
    protected $fillable = ['user_id', 'media_id', 'content'];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
