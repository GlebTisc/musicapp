<?php

namespace App\Http\Controllers\Proxy;

use App\Services\Clients\MusicServiceClient;
use Illuminate\Http\Client\Response;
use Illuminate\Http\Request;
use App\Http\Controllers\Controller;

class MusicServiceProxyController extends Controller
{
    public function __construct(private MusicServiceClient $client) {}


    /**
     * GET /music?page=1&search=...
     */
    public function get(Request $request): Response
    {
        return $this->client->get(
            $request->cookies->all(),
            $request->only(['page', 'search']),
        );
    }


    /**
     * GET /music/{id}
     */
    public function getOne(Request $request, string $id): Response
    {
        return $this->client->getOne($request->cookies->all(), $id);
    }


    /**
     * POST /music
     */
    public function create(Request $request): Response
    {
        $files = [];
        if ($file = $request->file('file')) $files['file'] = $file;
        if ($cover = $request->file('cover')) $files['cover'] = $cover;

        return $this->client->create(
            $request->cookies->all(),
            $request->except(['file', 'cover']),
            $files
        );
    }


    /**
     * PATCH /music/{id}
     */
    public function update(Request $request, string $id): Response
    {
        return $this->client->update(
            $request->cookies->all(),
            $request->only(['title', 'artist', 'category_id', 'year', 'duration']),
            $id,
        );
    }


    /**
     * POST /music/{id}/file
     */
    public function replaceFile(Request $request, string $id): Response
    {
        return $this->client->replaceFile(
            $request->cookies->all(),
            $request->file('file'),
            $id,
        );
    }


    /**
     * POST /music/{id}/cover
     */
    public function replaceCover(Request $request, string $id): Response
    {
        return $this->client->replaceCover(
            $request->cookies->all(),
            $request->file('cover'),
            $id,
        );
    }


    /**
     * DELETE /music/{id}
     */
    public function delete(Request $request, string $id): Response
    {
        return $this->client->delete($request->cookies->all(), $id);
    }
}
