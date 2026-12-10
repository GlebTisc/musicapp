<?php

namespace App\Http\Controllers\Proxy;

use App\Http\Controllers\Controller;
use App\Services\Clients\MusicServiceClient;
use Illuminate\Http\Client\Response;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class CategoryServiceProxyController extends Controller
{
    public function __construct(private MusicServiceClient $client) {}


    /**
     * GET /category?page=1&search=...
     */
    public function get(Request $request): JsonResponse
    {
        return $this->proxyResponse($this->client->getCategory(
            $request->cookies->all(),
            $request->only(['page', 'search']),
        ));
    }


    /**
     * GET /category/{id}
     */
    public function getOne(Request $request, string $id): JsonResponse
    {
        return $this->proxyResponse($this->client->getOneCategory($request->cookies->all(), $id));
    }


    /**
     * GET /category/all
     */
    public function getAll(Request $request): JsonResponse
    {
        return $this->proxyResponse($this->client->getAllCategories($request->cookies->all()));
    }


    /**
     * POST /category
     */
    public function create(Request $request): JsonResponse
    {
        return $this->proxyResponse($this->client->createCategory(
            $request->cookies->all(),
            $request->only(['name', 'slug'])
        ));
    }


    /**
     * PATCH /category/{id}
     */
    public function update(Request $request, string $id): JsonResponse
    {
        return $this->proxyResponse($this->client->updateCategory(
            $request->cookies->all(),
            $request->only(['name', 'slug']),
            $id,
        ));
    }


    /**
     * DELETE /music/{id}
     */
    public function delete(Request $request, string $id): JsonResponse
    {
        return $this->proxyResponse($this->client->deleteCategory($request->cookies->all(), $id));
    }


    /**
     * GET /category/random
     */
    public function random(Request $request): Response
    {
        return $this->client->randomCategories($request->cookies->all());
    }
}
