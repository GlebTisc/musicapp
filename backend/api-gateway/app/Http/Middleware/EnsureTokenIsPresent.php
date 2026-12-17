<?php

namespace App\Http\Middleware;

use App\Services\Clients\UserServiceClient;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureTokenIsPresent
{
    /**
     * Check the token
     * 
     * !!!Use only on non-user-service routes!!!
     *
     * @param  Closure(Request): (Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        $cookies = $request->cookies->all();
        $userClient = app(UserServiceClient::class);
        $response = $userClient->me($cookies);

        // check if token is valid
        if ($response->status() !== 200) {
            return response()->json([
                "error" => $response->json('error') ?? "AuthenticationError",
                "message" => $response->json('message') ?? "Not authorized"
            ], $response->status() ?? 401);
        }

        return $next($request);
    }
}
