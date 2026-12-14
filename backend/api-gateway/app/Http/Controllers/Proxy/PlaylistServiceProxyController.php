<?php

namespace App\Http\Controllers\Proxy;

use App\Http\Controllers\Controller;
use App\Services\Clients\MusicServiceClient;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PlaylistServiceProxyController extends Controller
{
    public function __construct(private MusicServiceClient $client) {}


    /**
     * GET /playlist
     */
    public function get(Request $request): JsonResponse
    {
        return $this->proxyResponse($this->client->getPlaylists($request->cookies->all()));
    }


    /**
     * POST /playlist
     */
    public function create(Request $request): JsonResponse
    {
        return $this->proxyResponse($this->client->createPlaylist(
            $request->cookies->all(),
            $request->only(['name', 'description'])
        ));
    }


    /**
     * GET /playlist/{id}
     */
    public function getOne(Request $request, string $id): JsonResponse
    {
        return $this->proxyResponse($this->client->getPlaylist($request->cookies->all(), $id));
    }


    /**
     * PATCH /playlist/{id}
     */
    public function update(Request $request, string $id): JsonResponse
    {
        return $this->proxyResponse($this->client->updatePlaylist(
            $request->cookies->all(),
            $id,
            $request->only(['name', 'description'])
        ));
    }


    /**
     * DELETE /playlist/{id}
     */
    public function delete(Request $request, string $id): JsonResponse
    {
        return $this->proxyResponse($this->client->deletePlaylist(
            $request->cookies->all(),
            $id
        ));
    }


    /**
     * POST /playlist/{id}/tracks
     */
    public function addTrack(Request $request, string $id): JsonResponse
    {
        return $this->proxyResponse($this->client->addTrackToPlaylist(
            $request->cookies->all(),
            $id,
            $request->only(['music_id'])
        ));
    }


    /**
     * DELETE /playlist/{id}/tracks/{music_id}
     */
    public function removeTrack(Request $request, string $id, string $musicId): JsonResponse
    {
        return $this->proxyResponse($this->client->removeTrackFromPlaylist(
            $request->cookies->all(),
            $id,
            $musicId
        ));
    }


    /**
     * PATCH /playlist/{id}/reorder
     */
    public function reorder(Request $request, string $id): JsonResponse
    {
        return $this->proxyResponse($this->client->reorderPlaylistTracks(
            $request->cookies->all(),
            $id,
            $request->only(['music_ids'])
        ));
    }


    /**
     * GET /playlist/liked
     */
    public function getLikedPlaylist(Request $request): JsonResponse
    {
        return $this->proxyResponse($this->client->getLikedPlaylist($request->cookies->all()));
    }
}
