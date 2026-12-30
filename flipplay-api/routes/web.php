<?php

use App\Http\Controllers\MediaWebController;
use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return view('welcome');
});

// [BLADE] Modul 5 (5.2 Integrasi API dengan Client): route web menghasilkan HTML
Route::get('/media', [MediaWebController::class, 'index']);
