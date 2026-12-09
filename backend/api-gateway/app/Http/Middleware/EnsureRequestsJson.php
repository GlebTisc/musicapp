<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureRequestsJson
{
    /**
     * Paths, where Content-Type is multipart/form-data
     */
    protected array $multipartPaths = [
        'api/music',
        'api/music/*',
        'api/music/*/file',
        'api/music/*/cover',
    ];


    /**
     * Handle an incoming request.
     *
     * @param  Closure(Request): (Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        // check if request has JSON format
        if (!$request->wantsJson()) {
            return response()->json([
                "error" => "NotAcceptable",
                "message" => "Only JSON responses are allowed"
            ], Response::HTTP_NOT_ACCEPTABLE);
        }

        // skip GET
        if ($request->getMethod() === 'GET') {
            return $next($request);
        }

        // check if request has JSON format
        if ($request->isJson()) {
            return $next($request);
        }

        // check if multipart is allowed
        if ($this->isMultipartAllowed($request)) {
            return $next($request);
        }

        return response()->json([
            "error" => "UnsupportedMediaType",
            "message" => "Only JSON requests are allowed",
            Response::HTTP_UNSUPPORTED_MEDIA_TYPE,
        ]);
    }


    /**
     * Check if request has multipart/form-data data
     */
    protected function isMultipartAllowed(Request $request): bool
    {
        $contentType = $request->header('Content-Type', '');

        if (!str_starts_with($contentType, 'multipart/form-data')) {
            return false;
        }

        return $request->is(...$this->multipartPaths);
    }
}
