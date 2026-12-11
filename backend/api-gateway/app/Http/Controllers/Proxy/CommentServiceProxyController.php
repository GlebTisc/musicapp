<?php

namespace App\Http\Controllers\Proxy;

use App\Http\Controllers\Controller;
use App\Services\Clients\MusicServiceClient;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class CommentServiceProxyController extends Controller
{
    public function __construct(private MusicServiceClient $client) {}


    /**
     * GET /music/{id}/comments
     */
    public function index(Request $request, string $id): JsonResponse
    {
        return $this->proxyResponse($this->client->getComments(
            $request->cookies->all(),
            $id,
            $request->only(['page']),
        ));
    }


    /**
     * POST /music/{id}/comments
     */
    public function store(Request $request, string $id): JsonResponse
    {
        return $this->proxyResponse($this->client->createComment(
            $request->cookies->all(),
            $id,
            $request->only(['text']),
        ));
    }


    /**
     * PATCH /music/{id}/comments/{comment_id}
     */
    public function update(Request $request, string $id, string $commentId): JsonResponse
    {
        return $this->proxyResponse($this->client->updateComment(
            $request->cookies->all(),
            $id,
            $commentId,
            $request->only(['text']),
        ));
    }


    /**
     * DELETE /music/{id}/comments/{comment_id}
     */
    public function destroy(Request $request, string $id, string $commentId): JsonResponse
    {
        return $this->proxyResponse($this->client->deleteComment(
            $request->cookies->all(),
            $id,
            $commentId,
        ));
    }
}
