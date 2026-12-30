<?php

use App\Http\Middleware\CheckOwner;
use App\Http\Middleware\CheckRole;
use Illuminate\Database\Eloquent\ModelNotFoundException;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Request;
use Symfony\Component\HttpKernel\Exception\NotFoundHttpException;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        api: __DIR__.'/../routes/api.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        // [RBAC] Modul 5 (3.4 Otorisasi Berbasis Role): alias middleware
        $middleware->alias([
            'role' => CheckRole::class,
            'owner' => CheckOwner::class,
        ]);

        // [MIDDLEWARE] Modul 5 (3.1 Middleware): request tanpa token dibalas 401, bukan redirect ke halaman login
        $middleware->redirectGuestsTo(fn () => null);
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        // [BEARER TOKEN] Modul 5 (3.3 Pengujian API): error API selalu berbentuk JSON
        $exceptions->shouldRenderJsonWhen(fn (Request $request) => $request->is('api/*'));

        $exceptions->render(function (NotFoundHttpException $e, Request $request) {
            if ($request->is('api/*')) {
                $message = $e->getPrevious() instanceof ModelNotFoundException
                    ? 'Data '.class_basename($e->getPrevious()->getModel()).' dengan ID tersebut tidak ditemukan.'
                    : 'Endpoint tidak ditemukan.';

                return response()->json(['message' => $message], 404);
            }
        });
    })->create();
