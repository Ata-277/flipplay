<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\CollectionController;
use App\Http\Controllers\MediaController;
use App\Http\Controllers\StudioController;
use App\Http\Controllers\SummaryController;
use App\Http\Controllers\UserController;
use Illuminate\Support\Facades\Route;

// [PROTEKSI ROUTE] Modul 5 (3.2 Public Route): bisa diakses tanpa token
Route::apiResource('media', MediaController::class)->parameters(['media' => 'media'])->only(['index', 'show']);
Route::get('studios', [StudioController::class, 'index']);
Route::get('studios/{studio}/media', [StudioController::class, 'media']);

// [PROTEKSI ROUTE] Modul 5 (3.2 Route Group): prefix auth, group auth:api berada di dalamnya
Route::prefix('auth')->group(function () {
    Route::post('register', [AuthController::class, 'register']);
    Route::post('login', [AuthController::class, 'login'])->middleware('throttle:login');

    Route::middleware('auth:api')->group(function () {
        Route::get('me', [AuthController::class, 'me']);
        Route::post('logout', [AuthController::class, 'logout']);
    });
});

// [PROTEKSI ROUTE] Modul 5 (3.2 Protected Route): wajib Bearer token
Route::middleware('auth:api')->group(function () {
    // [OTORISASI] Modul 5 (1.1 Otorisasi): hanya pemilik akun
    Route::middleware('owner')->group(function () {
        Route::get('users/{user}', [UserController::class, 'show']);
        Route::get('users/{user}/collection', [CollectionController::class, 'index']);
        Route::post('users/{user}/collection', [CollectionController::class, 'store']);
        Route::patch('users/{user}/collection/{media}', [CollectionController::class, 'update']);
        Route::delete('users/{user}/collection/{media}', [CollectionController::class, 'destroy']);
    });

    // [RBAC] Modul 5 (3.4 RBAC) dan Demo Creator Studio: hanya role creator
    Route::middleware('role:creator')->group(function () {
        Route::get('users', [UserController::class, 'index']);
        Route::apiResource('creator-studio/media', MediaController::class)
            ->parameters(['media' => 'media'])
            ->names('creator-studio.media');
        Route::post('creator-studio/media/{id}/restore', [MediaController::class, 'restore'])->whereNumber('id');
        Route::apiResource('creator-studio/studios', StudioController::class)
            ->only(['store', 'update', 'destroy'])
            ->names('creator-studio.studios');
        Route::get('creator-studio/summary', SummaryController::class);
    });
});
