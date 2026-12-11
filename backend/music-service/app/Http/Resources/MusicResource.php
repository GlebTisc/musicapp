<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class MusicResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            '_id'         => (string) $this->_id,
            'title'       => $this->title,
            'artist'      => $this->artist,
            'category_id' => $this->category_id,
            'duration'    => $this->duration,
            'url'         => $this->url ? asset('storage/' . $this->url) : null,
            'cover_url'   => $this->cover_url
                ? asset('storage/' . $this->cover_url)
                : asset('images/default-cover.jpg'),
            'year'        => $this->year,
            'views_count'  => (int) ($this->views_count ?? 0),
            'likes_count'  => (int) ($this->likes_count ?? 0),
            'liked_by_me'  => (bool) ($this->liked_by_me ?? false),
            'createdAt'   => $this->created_at?->toIso8601String(),
            'updatedAt'   => $this->updated_at?->toIso8601String(),
            'guest_views_remaining' => $this->guest_views_remaining
        ];
    }
}
