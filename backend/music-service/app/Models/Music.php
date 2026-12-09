<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use MongoDB\Laravel\Eloquent\Model;
use MongoDB\Laravel\Relations\BelongsTo;

#[Fillable(['category_id', 'title', 'artist', 'duration', 'url', 'cover_url', 'year', 'views_count', 'likes_count'])]
class Music extends Model
{
    protected $casts = [
        'duration' => 'integer',
        'year' => 'integer',
        'views_count' => 'integer',
        'likes_count' => 'integer',
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
    ];

    public function category(): BelongsTo
    {
        /** @var BelongsTo $relation */
        $relation = $this->belongsTo(Category::class, 'category_id');
        return $relation;
    }
}
