<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('media', function (Blueprint $table) {
            $table->id();
            $table->foreignId('studio_id')->nullable()->constrained()->nullOnDelete();
            $table->string('title')->unique();
            $table->enum('type', ['anime', 'drama', 'manga', 'light_novel']);
            $table->string('genre', 50);
            $table->enum('aura', ['energy', 'melancholy', 'binge', 'isekai']);
            $table->unsignedInteger('total')->comment('Jumlah episode, bab, atau volume');
            $table->text('synopsis')->nullable();
            $table->decimal('rating', 3, 1)->nullable();
            $table->string('cover_url')->nullable();
            $table->timestamps();
            $table->softDeletes();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('media');
    }
};
