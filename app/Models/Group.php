<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Group extends Model
{
    protected $fillable = ['public_id', 'name', 'url', 'internal', 'image', 'sort_order'];

    protected $casts = [
        'internal' => 'boolean',
    ];
}
