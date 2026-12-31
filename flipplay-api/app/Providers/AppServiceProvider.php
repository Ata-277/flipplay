<?php

namespace App\Providers;

use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;
use Illuminate\Support\Str;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
    }

    public function boot(): void
    {
        // Relasi yang lupa di-with() (query N+1) langsung menggagalkan tes
        Model::preventLazyLoading($this->app->runningUnitTests());

        // [BATAS LOGIN] Modul 6 (2.1 Login): 5 kali gagal per menit untuk tiap email dan IP, lalu dibalas 429
        RateLimiter::for('login', function (Request $request) {
            $email = $request->input('email');

            return Limit::perMinute(5)
                ->by(Str::lower(is_string($email) ? $email : '').'|'.$request->ip())
                ->after(fn ($response) => $response->getStatusCode() === 401)
                ->response(fn (Request $request, array $headers) => response()->json([
                    'message' => "Sudah 5 kali gagal masuk. Coba lagi dalam {$headers['Retry-After']} detik.",
                ], 429, $headers));
        });
    }
}
