<?php

namespace App\Http\Controllers;

use App\Http\Resources\MediaResource;
use App\Models\Media;
use App\Models\Studio;
use App\Models\User;
use Illuminate\Http\JsonResponse;

class SummaryController extends Controller
{
    // [RBAC] Modul 6 (Demo Creator Studio): angka ringkasan untuk halaman Admin
    public function __invoke(): JsonResponse
    {
        $popular = Media::with('studio')->withCount('users')->has('users')->orderByDesc('users_count')->orderBy('title')->limit(5)->get();

        return response()->json(['data' => [
            'media' => Media::count(),
            'studios' => Studio::count(),
            'users' => User::where('role', 'user')->count(),
            'creators' => User::where('role', 'creator')->count(),
            'popular' => MediaResource::collection($popular),
        ]]);
    }
}
