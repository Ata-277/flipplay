<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

// [REVIEW] UAP: tabel ulasan
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('reviews', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete(); // foreign key ke tabel users
            $table->foreignId('media_id')->constrained()->cascadeOnDelete(); // foreign key ke tabel media
            $table->string('content', 500);
            $table->timestamps(); // created_at dan updated_at
            $table->unique(['user_id', 'media_id']); // satu pengguna, satu ulasan per media
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('reviews');
    }
};
