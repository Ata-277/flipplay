<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

// Tipe baru: anime, donghua, k_drama, j_drama, c_drama. Manga dan light novel menjadi anime.
return new class extends Migration
{
    public function up(): void
    {
        // Lepas batas enum dulu, supaya baris lama bisa dipindah ke tipe baru
        Schema::table('media', fn (Blueprint $table) => $table->string('type')->change());

        DB::transaction(function () {
            // Jumlah episode anime TV yang sudah tayang per Desember 2026 (AniList)
            foreach (['Vinland Saga' => 48, 'Chainsaw Man' => 12, 'Re:Zero' => 85] as $title => $total) {
                DB::table('media')->where('title', $title)->whereIn('type', ['manga', 'light_novel'])->update(['total' => $total]);
            }
            DB::table('media')->whereIn('type', ['manga', 'light_novel'])->update(['type' => 'anime']);

            $studios = fn (array $countries) => DB::table('studios')->whereIn('country', $countries)->pluck('id');
            DB::table('media')->where('type', 'drama')->whereIn('studio_id', $studios(['Jepang']))->update(['type' => 'j_drama']);
            DB::table('media')->where('type', 'drama')->whereIn('studio_id', $studios(['China', 'Tiongkok']))->update(['type' => 'c_drama']);
            DB::table('media')->where('type', 'drama')->update(['type' => 'k_drama']);

            // Progres di rak tidak boleh lebih dari jumlah episode yang baru
            DB::table('media')->select('id', 'total')->orderBy('id')->each(fn ($m) => DB::table('media_user')
                ->where('media_id', $m->id)->where('progress', '>', $m->total)
                ->update(['progress' => $m->total, 'status' => 'completed']));
        });

        Schema::table('media', function (Blueprint $table) {
            $table->enum('type', ['anime', 'donghua', 'k_drama', 'j_drama', 'c_drama'])->change();
            $table->unsignedInteger('total')->comment('Jumlah episode')->change();
        });
    }

    // Manga dan light novel yang sudah menjadi anime tidak bisa dibedakan lagi, jadi tetap anime
    public function down(): void
    {
        Schema::table('media', fn (Blueprint $table) => $table->string('type')->change());
        DB::table('media')->where('type', 'donghua')->update(['type' => 'anime']);
        DB::table('media')->whereIn('type', ['k_drama', 'j_drama', 'c_drama'])->update(['type' => 'drama']);
        Schema::table('media', fn (Blueprint $table) => $table->enum('type', ['anime', 'drama', 'manga', 'light_novel'])->change());
    }
};
