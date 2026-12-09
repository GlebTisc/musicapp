<?php

namespace App\Http\Controllers;

use Illuminate\Http\Client\Response;
use Illuminate\Http\JsonResponse;

abstract class Controller
{
    /**
     * Proxy headers of the response and convert response to JSON format
     */
    protected function proxyResponse(Response $response): JsonResponse
    {
        $jsonResponse = response()->json(
            $response->json() ?? [],
            $response->status()
        );

        // set all Set-Cookie headers
        foreach ($response->toPsrResponse()->getHeader('Set-Cookie') as $cookie) {
            $jsonResponse->headers->set('Set-Cookie', (string) $cookie, false);
        }

        return $jsonResponse;
    }
}
