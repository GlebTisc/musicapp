<?php

namespace App\Providers;

use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        // limitation for unauthorized users
        RateLimiter::for(
            'global',
            fn(Request $request) =>
            Limit::perMinute(100)->by($request->ip())
        );

        // limitation for the api
        RateLimiter::for(
            'api',
            fn(Request $request) =>
            Limit::perMinute(100)->by('ip:' . $request->ip())
        );

        // limitation for strict routes (registration, login, etc.)
        RateLimiter::for(
            'strict',
            fn(Request $request) =>
            Limit::perMinute(20)->by('ip:' . $request->ip())->response(
                fn() => response()->json([
                    'error'   => 'TooManyRequests',
                    'message' => 'Too many requests. Try again later',
                    'status'  => 429,
                ], 429)
            )
        );

        Http::globalRequestMiddleware(function ($request) {
            $requestId = request()->attributes->get('request_id')
                ?? request()->header('X-Request-ID')
                ?? (string) \Illuminate\Support\Str::uuid();

            return $request->withHeader('X-Request-ID', $requestId);
        });
    }
}
