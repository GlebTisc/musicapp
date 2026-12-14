<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use MongoDB\Laravel\Eloquent\Model;

#[Fillable('user_id', 'name', 'description', 'tracks')]
class Playlist extends Model
{
    protected $casts = [
        'tracks'     => 'array',
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
    ];
}
