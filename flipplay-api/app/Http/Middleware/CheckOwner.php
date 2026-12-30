<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

// [OTORISASI] Modul 5 (1.1 Otorisasi): pengguna hanya boleh mengakses data miliknya sendiri
class CheckOwner
{
    public function handle(Request $request, Closure $next): Response
    {
        if (! auth('api')->user()->is($request->route('user'))) {
            return response()->json(['message' => 'Akses ditolak. Ini bukan data milikmu.'], 403);
        }

        return $next($request);
    }
}
