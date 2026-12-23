<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Product extends Model
{
    protected $fillable = [
        'public_id', 'name', 'game', 'badge', 'price', 'discount_price',
        'rating', 'sold', 'sold_at', 'specs', 'image', 'images', 'sort_order',
    ];

    protected $casts = [
        'price' => 'integer',
        'discount_price' => 'integer',
        'rating' => 'integer',
        'sold' => 'boolean',
        'sold_at' => 'datetime',
        'specs' => 'array',
        'images' => 'array',
    ];
}
