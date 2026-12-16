<?php

namespace App\Http\Controllers;

use App\Http\Resources\MusicResource;
use App\Http\Resources\PlaylistResource;
use App\Models\Like;
use App\Models\Music;
use App\Models\Playlist;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PlaylistController extends Controller
{
    /**
     * Get user's playlists
     */
    public function index(Request $request): JsonResponse
    {
        $userId = $request->attributes->get('user')['id'];
        $playlists = Playlist::where('user_id', $userId)
            ->orderBy('updated_at', 'desc')
            ->get();

        return response()->json([
            'status' => 'success',
            'data'   => PlaylistResource::collection($playlists),
        ]);
    }


    /**
     * Create a playlist
     */
    public function store(Request $request): JsonResponse
    {
        $userId = $request->attributes->get('user')['id'];
        $data = $request->validate([
            'name'        => ['required', 'string', 'min:1', 'max:100'],
            'description' => ['sometimes', 'nullable', 'string', 'max:500'],
        ]);

        $playlist = Playlist::create([
            'user_id'     => $userId,
            'name'        => $data['name'],
            'description' => $data['description'] ?? null,
            'tracks'      => [],
        ]);

        return response()->json([
            'status' => 'success',
            'data'   => new PlaylistResource($playlist),
        ], 201);
    }


    /**
     * Get playlist's data
     */
    public function show(Request $request, string $id): JsonResponse
    {
        $userId = $request->attributes->get('user')['id'];
        $playlist = Playlist::where('_id', $id)->where('user_id', $userId)->firstOrFail();

        $request->attributes->set('include_tracks', true);

        return response()->json([
            'status' => 'success',
            'data'   => new PlaylistResource($playlist),
        ]);
    }


    /**
     * Update the playlist
     */
    public function update(Request $request, string $id): JsonResponse
    {
        $userId = $request->attributes->get('user')['id'];
        $playlist = Playlist::where('_id', $id)->where('user_id', $userId)->firstOrFail();

        $data = $request->validate([
            'name'        => ['sometimes', 'string', 'min:1', 'max:100'],
            'description' => ['sometimes', 'nullable', 'string', 'max:500'],
        ]);

        $playlist->fill($data)->save();

        return response()->json([
            'status' => 'success',
            'data'   => new PlaylistResource($playlist),
        ]);
    }


    /**
     * Delete the playlist
     */
    public function destroy(Request $request, string $id): JsonResponse
    {
        $userId = $request->attributes->get('user')['id'];
        Playlist::where('_id', $id)->where('user_id', $userId)->delete();

        return response()->json(['status' => 'success']);
    }


    /**
     * Add music track to the playlist
     */
    public function addTrack(Request $request, string $id): JsonResponse
    {
        $userId = $request->attributes->get('user')['id'];
        $data = $request->validate([
            'music_id' => ['required', 'string', 'regex:/^[a-f0-9]{24}$/'],
        ]);

        Playlist::where('_id', $id)->where('user_id', $userId)->firstOrFail();

        if (!Music::where('_id', $data['music_id'])->exists()) abort(404, 'Music not found');

        $playlist = Playlist::findOrFail($id);
        $maxPos = collect($playlist->tracks ?? [])->max('position') ?? -1;

        Playlist::where('_id', $id)->push('tracks', [
            'music_id' => $data['music_id'],
            'position' => $maxPos + 1,
            'added_at' => now(),
        ]);
        Playlist::where('_id', $id)->update(['updated_at' => now()]);

        return response()->json(['status' => 'success', 'data' => new PlaylistResource($playlist->refresh())]);
    }


    /**
     * Remove track from the playlist
     */
    public function removeTrack(Request $request, string $id, string $musicId): JsonResponse
    {
        $userId = $request->attributes->get('user')['id'];
        Playlist::where('_id', $id)->where('user_id', $userId)->firstOrFail();

        Playlist::where('_id', $id)->pull('tracks', ['music_id' => $musicId]);

        $playlist = Playlist::findOrFail($id);
        $reindexed = collect($playlist->tracks ?? [])
            ->sortBy('position')
            ->values()
            ->map(fn($t, $i) => [...$t, 'position' => $i])
            ->all();

        Playlist::where('_id', $id)->update(['tracks' => $reindexed, 'updated_at' => now()]);

        return response()->json(['status' => 'success']);
    }


    /**
     * Delete user's playlists (soft delete; sets deleted_at)
     */
    public function softDeleteByUser(Request $request, string $userId): JsonResponse
    {
        $deleted = Playlist::where('user_id', $userId)->delete();
        return response()->json([
            'status' => 'success',
            'data'   => ['deleted' => $deleted],
        ]);
    }


    /**
     * Delete user's playlists (hard delete; deletes playlist entirely)
     */
    public function hardDeleteByUser(Request $request, string $userId): JsonResponse
    {
        $deleted = Playlist::withTrashed()->where('user_id', $userId)->forceDelete();
        return response()->json([
            'status' => 'success',
            'data'   => ['deleted' => $deleted]
        ]);
    }


    /**
     * Restore playlists by user id
     */
    public function restoreByUser(Request $request, string $userId): JsonResponse
    {
        $data = $request->validate([
            'startedAt' => ['required', 'date_format:Y-m-d\TH:i:s.v\Z']
        ]);

        $startedAt = Carbon::createFromFormat(
            'Y-m-d\TH:i:s.v\Z',
            $data['started_at'],
            'UTC'
        )->utc();

        $restored = Playlist::withTrashed()
            ->where('user_id', $userId)
            ->where('deleted_at', '>=', $startedAt)
            ->restore();

        return response()->json([
            'status' => 'success',
            'data'   => ['restored' => $restored]
        ]);
    }


    /**
     * Virtual like playlist
     */
    public function liked(Request $request): JsonResponse
    {
        $userId = $request->attributes->get('user')['id'];

        $likedIds = Like::where('user_id', $userId)
            ->orderBy('created_at', 'desc')
            ->pluck('music_id')
            ->toArray();

        $musicList = empty($likedIds)
            ? collect()
            : Music::whereIn('_id', $likedIds)->with('category')->get()
            ->keyBy(fn($m) => (string) $m->_id);

        $tracks = collect($likedIds)->map(fn($id, $i) => $musicList->has($id) ? [
            'music_id' => $id,
            'position' => $i,
            'music'    => new MusicResource($musicList[$id]),
        ] : null)->filter()->values()->all();

        return response()->json([
            'status' => 'success',
            'data' => [
                'playlist' => [
                    '_id'          => 'liked',
                    'name'         => 'Liked Songs',
                    'description'  => null,
                    'tracks_count' => count($tracks),
                    'is_system'    => true,
                ],
                'tracks' => $tracks,
            ],
        ]);
    }
}
