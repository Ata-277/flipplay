<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

// [RBAC] Modul 5 (3.4 Otorisasi Berbasis Role): role yang tidak berhak dibalas 403
class CheckRole
{
    public function handle(Request $request, Closure $next, string ...$roles): Response
    {
        if (! in_array(auth('api')->user()->role, $roles, true)) {
            return response()->json(['message' => 'Akses ditolak. Akunmu tidak punya izin untuk ini.'], 403);
        }

        return $next($request);
    }
}
