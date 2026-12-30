<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

// [FILE UPLOAD] Modul 5 (4.1 File Storage): database hanya menyimpan path, bukan isi file
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('media', function (Blueprint $table) {
            $table->string('cover_path')->nullable()->after('cover_url');
        });
    }

    public function down(): void
    {
        Schema::table('media', function (Blueprint $table) {
            $table->dropColumn('cover_path');
        });
    }
};
