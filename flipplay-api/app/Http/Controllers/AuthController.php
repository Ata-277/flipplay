<?php

namespace App\Http\Controllers;

use App\Http\Requests\LoginRequest;
use App\Http\Requests\RegisterRequest;
use App\Http\Resources\UserResource;
use App\Models\User;
use Illuminate\Http\JsonResponse;

class AuthController extends Controller
{
    // [JWT] Modul 5 (2.2 Endpoint Autentikasi): register, password di-hash oleh cast "hashed"
    public function register(RegisterRequest $request): JsonResponse
    {
        $user = User::create($request->validated())->refresh();

        return (new UserResource($user))
            ->additional(['message' => 'Registrasi berhasil.'])
            ->response()
            ->setStatusCode(201);
    }

    // [JWT] Modul 5 (1.3 JWT): login mengembalikan token JWT, kredensial salah dibalas 401
    public function login(LoginRequest $request): JsonResponse
    {
        $token = auth('api')->attempt($request->validated());

        if (! $token) {
            return response()->json(['message' => 'Email atau password tidak cocok. Cek lagi keduanya.'], 401);
        }

        return response()->json([
            'message' => 'Kamu sudah masuk.',
            'data' => [
                'user' => new UserResource(auth('api')->user()),
                'token' => $token,
                'token_type' => 'bearer',
                'expires_in' => auth('api')->factory()->getTTL() * 60,
            ],
        ]);
    }

    // [BEARER TOKEN] Modul 5 (3.3 Bearer Token): identitas pengguna dibaca dari token
    public function me(): UserResource
    {
        return new UserResource(auth('api')->user());
    }

    // [MIDDLEWARE] Modul 5 (3.1 Middleware): token masuk blacklist sehingga tidak bisa dipakai lagi
    public function logout(): JsonResponse
    {
        auth('api')->logout();

        return response()->json(['message' => 'Kamu sudah keluar.']);
    }
}
