<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

// Kolom yang dipakai menyaring dan mengurutkan. title dan studios.name sudah punya index unik, studio_id dari foreign key
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('media', function (Blueprint $table) {
            $table->index(['type', 'deleted_at', 'rating']); // library satu dunia, urut rating
            $table->index(['deleted_at', 'rating']); // semua dunia, urut rating
        });
        Schema::table('media_user', fn (Blueprint $table) => $table->index(['user_id', 'updated_at'])); // rak, urut yang terakhir ditandai
        Schema::table('users', fn (Blueprint $table) => $table->index('role')); // hitungan di ringkasan admin
    }

    public function down(): void
    {
        Schema::table('media', function (Blueprint $table) {
            $table->dropIndex(['type', 'deleted_at', 'rating']);
            $table->dropIndex(['deleted_at', 'rating']);
        });
        // MySQL memakai index gabungan ini untuk foreign key user_id, jadi penggantinya dibuat dulu
        Schema::table('media_user', fn (Blueprint $table) => $table->index('user_id'));
        Schema::table('media_user', fn (Blueprint $table) => $table->dropIndex(['user_id', 'updated_at']));
        Schema::table('users', fn (Blueprint $table) => $table->dropIndex(['role']));
    }
};
