<?php

namespace App\Http\Resources;

use App\Models\Music;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class PlaylistResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $tracks = $this->tracks ?? [];

        return [
            '_id'          => (string) $this->_id,
            'name'         => $this->name,
            'description'  => $this->description,
            'tracks_count' => count($tracks),
            'createdAt'    => $this->created_at?->toIso8601String(),
            'updatedAt'    => $this->updated_at?->toIso8601String(),

            'tracks' => $this->when(
                $request->attributes->has('include_tracks'),
                fn() => $this->serializeTracks($request),
            ),
        ];
    }


    /**
     * Return the music list
     */
    private function serializeTracks(Request $request): array
    {
        $tracks = collect($this->tracks ?? [])->sortBy('position')->values();
        $musicIds = $tracks->pluck('music_id')->unique()->toArray();
        $musicList = Music::whereIn('_id', $musicIds)->get()->keyBy(fn($music) => (string) $music->_id);

        return $tracks->map(function ($track) use ($musicList) {
            $music = $musicList->get($track['music_id']);
            return $music ? [
                'music_id' => $track['music_id'],
                'position' => (int) $track['position'],
                'added_at' => $track['added_at']->toIso8601String(),
                'music'    => new MusicResource($music)
            ] : null;
        })->filter()->values()->all();
    }
}
