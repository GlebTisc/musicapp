<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use MongoDB\Laravel\Eloquent\Model;
use MongoDB\Laravel\Relations\HasMany;

#[Fillable(['name', 'slug'])]
class Category extends Model
{
    protected $casts = [
        'created_at' => 'datetime',
        'updated_at' => 'datetime'
    ];


    public function toArray(): array
    {
        $array = parent::toArray();

        // convert id column back to _id
        if (array_key_exists('id', $array) && !array_key_exists('_id', $array)) {
            $array['_id'] = $array['id'];
            unset($array['id']);
        }

        return $array;
    }


    public function music(): HasMany
    {
        /** @var HasMany $relation */
        $relation = $this->hasMany(Music::class, 'category_id');
        return $relation;
    }
}
