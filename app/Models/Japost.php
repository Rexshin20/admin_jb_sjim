<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Japost extends Model
{
    protected $fillable = ['public_id', 'name', 'game', 'price', 'price_label', 'image', 'sort_order'];

    protected $casts = [
        'price' => 'integer',
    ];
}
