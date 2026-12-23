<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Rental extends Model
{
    protected $fillable = ['public_id', 'name', 'game', 'price', 'booking', 'status', 'image', 'sort_order'];

    protected $casts = [
        'price' => 'integer',
        'booking' => 'boolean',
    ];
}
