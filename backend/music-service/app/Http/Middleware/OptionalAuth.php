<?php

namespace App\Http\Middleware;

use Closure;
use Firebase\JWT\JWT;
use Firebase\JWT\Key;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;
use Throwable;

class OptionalAuth
{
    /**
     * Handle an incoming request.
     *
     * @param  Closure(Request): (Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        $token = $request->cookie(config('jwt.cookie_name'))
            ?? $request->bearerToken();

        try {
            $key = file_get_contents(config('jwt.public_key_path'));
            $payload = JWT::decode($token, new Key($key, config('jwt.algo')));
            $request->attributes->set('user', [
                'id' => $payload->id ?? null,
                'role' => $payload->role ?? null,
                'username' => $payload->username ?? null
            ]);
        } catch (Throwable) {
            // user is unauthorized (guest); ignore
        }

        return $next($request);
    }
}
