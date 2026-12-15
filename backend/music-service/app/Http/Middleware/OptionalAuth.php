<?php

namespace App\Http\Middleware;

use Closure;
use Firebase\JWT\ExpiredException;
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
        $token = $request->cookie(config('jwt.cookie_name')) ?? $request->bearerToken();
        $hasRefresh = (bool) $request->cookie('refreshToken');

        if (!$token) {
            return $hasRefresh ? $this->throwError('Access token missing') : $next($request);
        }

        $key = file_get_contents(config('jwt.public_key_path'));

        try {
            $payload = JWT::decode($token, new Key($key, config('jwt.algo')));

            $request->attributes->set('user', [
                'id' => $payload->id ?? null,
                'role' => $payload->role ?? null,
                'username' => $payload->username ?? null,
            ]);
        } catch (ExpiredException) {
            if ($hasRefresh) return $this->throwError('Access token expired');
        } catch (Throwable) {
            if ($hasRefresh) return $this->throwError('Access token invalid');
        }

        return $next($request);
    }


    /**
     * Throw an error (if token was expired)
     * 
     * @param string $message
     */
    private function throwError(string $message): Response
    {
        return response()->json([
            'error' => 'TokenExpired',
            'message' => $message,
            'status' => 401,
        ], 401);
    }
}
