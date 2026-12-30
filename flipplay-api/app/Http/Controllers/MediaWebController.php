<?php

namespace App\Http\Controllers;

use App\Http\Resources\MediaResource;
use App\Models\Media;
use Illuminate\View\View;

// [BLADE] Modul 5 (5.2 Integrasi API dengan Client): Blade memakai resource yang sama dengan API
class MediaWebController extends Controller
{
    public function index(): View
    {
        $media = Media::with('studio')->orderByDesc('rating')->get();

        return view('media.index', ['media' => MediaResource::collection($media)->resolve()]);
    }
}
