<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;

// [RBAC] Modul 5 (3.4 Otorisasi Berbasis Role): akun creator hanya dibuat lewat seeder
class CreatorSeeder extends Seeder
{
    public function run(): void
    {
        $creator = User::firstOrNew(['email' => 'creator@flipplay.test']);
        $creator->forceFill(['name' => 'Creator FlipPlay', 'password' => 'password', 'role' => 'creator'])->save();
    }
}
