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
            '_id' => (string) $this->_id,
            'title' => $this->title,
            'artist' => $this->artist,
            'category_id'  => $this->category_id,
            'duration' => $this->duration,
            'url' => $this->url,
            'cover_url' => $this->cover_url,
            'year' => $this->year,
            'createdAt' => $this->created_at?->toIso8601String(),
            'updatedAt' => $this->updated_at?->toIso8601String(),
        ];
    }
}
