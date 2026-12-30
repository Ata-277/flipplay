<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

// J-drama tidak dipakai lagi. Judulnya di-soft delete, jadi masih bisa dikembalikan lewat rollback.
// Nilai j_drama tetap ada di enum supaya baris lamanya sah. Isian baru ditolak oleh Media::TYPES.
return new class extends Migration
{
    public function up(): void
    {
        DB::table('media')->where('type', 'j_drama')->whereNull('deleted_at')->update(['deleted_at' => now()]);
    }

    public function down(): void
    {
        DB::table('media')->where('type', 'j_drama')->update(['deleted_at' => null]);
    }
};
