<?php

namespace App\Http\Controllers\Proxy;

use App\Services\Clients\MusicServiceClient;
use Illuminate\Http\Client\Response;
use Illuminate\Http\Request;
use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;

class MusicServiceProxyController extends Controller
{
    public function __construct(private MusicServiceClient $client) {}


    /**
     * GET /music?page=1&search=...
     */
    public function get(Request $request): JsonResponse
    {
        return $this->proxyResponse($this->client->get(
            $request->cookies->all(),
            $request->only(['page', 'search']),
        ));
    }


    /**
     * GET /music/{id}
     */
    public function getOne(Request $request, string $id): JsonResponse
    {
        return $this->proxyResponse($this->client->getOne($request->cookies->all(), $id));
    }


    /**
     * POST /music
     */
    public function create(Request $request): JsonResponse
    {
        $files = [];
        if ($file = $request->file('file')) $files['file'] = $file;
        if ($cover = $request->file('cover')) $files['cover'] = $cover;

        return $this->proxyResponse($this->client->create(
            $request->cookies->all(),
            $request->except(['file', 'cover']),
            $files
        ));
    }


    /**
     * PATCH /music/{id}
     */
    public function update(Request $request, string $id): JsonResponse
    {
        return $this->proxyResponse($this->client->update(
            $request->cookies->all(),
            $request->only(['title', 'artist', 'category_id', 'year', 'duration']),
            $id,
        ));
    }


    /**
     * POST /music/{id}
     */
    public function updateFull(Request $request, string $id): JsonResponse
    {
        $file = $request->file('file');
        $cover = $request->file('cover');

        // isValid guard — иначе getMimeType() упадёт на пустом tmp_name
        if ($file !== null && !$file->isValid()) {
            return response()->json([
                'error'   => 'ValidationError',
                'message' => 'Audio file failed to upload',
                'status'  => 422,
                'details' => [['field' => 'file', 'message' => 'Audio file failed to upload']],
            ], 422);
        }
        if ($cover !== null && !$cover->isValid()) {
            return response()->json([
                'error'   => 'ValidationError',
                'message' => 'Cover file failed to upload',
                'status'  => 422,
                'details' => [['field' => 'cover', 'message' => 'Cover file failed to upload']],
            ], 422);
        }

        return $this->proxyResponse($this->client->updateFull(
            $request->cookies->all(),
            $request->except(['file', 'cover']),
            array_filter(['file' => $file, 'cover' => $cover]),
            $id,
        ));
    }


    /**
     * POST /music/{id}/file
     */
    public function replaceFile(Request $request, string $id): JsonResponse
    {
        return $this->proxyResponse($this->client->replaceFile(
            $request->cookies->all(),
            $request->file('file'),
            $id,
        ));
    }


    /**
     * POST /music/{id}/cover
     */
    public function replaceCover(Request $request, string $id): JsonResponse
    {
        return $this->proxyResponse($this->client->replaceCover(
            $request->cookies->all(),
            $request->file('cover'),
            $id,
        ));
    }


    /**
     * DELETE /music/{id}
     */
    public function delete(Request $request, string $id): JsonResponse
    {
        return $this->proxyResponse($this->client->delete($request->cookies->all(), $id));
    }


    /**
     * POST /music/{id}/like
     */
    public function like(Request $request, string $id): JsonResponse
    {
        return $this->proxyResponse($this->client->like($request->cookies->all(), $id));
    }


    /**
     * DELETE /music/{id}/like
     */
    public function unlike(Request $request, string $id): JsonResponse
    {
        return $this->proxyResponse($this->client->unlike($request->cookies->all(), $id));
    }


    /**
     * POST /music/{id}/view
     */
    public function view(Request $request, string $id): JsonResponse
    {
        return $this->proxyResponse($this->client->view($request->cookies->all(), $id));
    }


    /**
     * GET /music/liked
     */
    public function liked(Request $request): JsonResponse
    {
        return $this->proxyResponse($this->client->liked(
            $request->cookies->all(),
            $request->only(['page']),
        ));
    }


    /**
     * GET /music/popular
     */
    public function popular(Request $request): Response
    {
        return $this->client->popular($request->cookies->all());
    }


    /**
     * GET /music/liked-most
     */
    public function mostLiked(Request $request): Response
    {
        return $this->client->mostLiked($request->cookies->all());
    }


    /**
     * GET /music/by-category/{categoryId}
     */
    public function byCategory(Request $request, string $categoryId): Response
    {
        return $this->client->byCategory($request->cookies->all(), $categoryId);
    }
}
