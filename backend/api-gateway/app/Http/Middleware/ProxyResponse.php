<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Client\Response as ClientResponse;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Response;

class ProxyResponse
{
    /**
     * Handle an incoming request.
     *
     * @param  Closure(Request): (Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        $response = $next($request);

        if (!$response instanceof ClientResponse) {
            return $response;
        }

        $json = $this->toJsonResponse($response);

        // копируем все Set-Cookie (access/refresh) от user-service
        foreach ($response->toPsrResponse()->getHeader('Set-Cookie') as $cookie) {
            $json->headers->set('Set-Cookie', (string) $cookie, false);
        }

        return $json;
    }


    /**
     * Convert body to json format
     */
    private function toJsonResponse(ClientResponse $response): JsonResponse
    {
        // if upstream returned an error or not json
        $contentType = $response->header('Content-Type') ?? '';
        $isJson = str_contains($contentType, 'json');

        if (!$isJson && $response->body() !== '') {
            return response()->json(
                ['error' => 'BadGateway', 'message' => 'Upstream returned non-JSON', 'status' => $response->status()],
                $response->status() === 0 ? 502 : $response->status(),
            );
        }

        return response()->json($response->json() ?? [], $response->status());
    }
}
