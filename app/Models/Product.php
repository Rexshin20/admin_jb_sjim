<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Product extends Model
{
    protected $fillable = [
        'public_id', 'category_id', 'name', 'game', 'badge', 'price', 'discount_price',
        'rating', 'sold', 'sold_at', 'specs', 'image', 'images', 'sort_order',
    ];

    protected $casts = [
        'category_id' => 'integer',
        'price' => 'integer',
        'discount_price' => 'integer',
        'rating' => 'integer',
        'sold' => 'boolean',
        'sold_at' => 'datetime',
        'specs' => 'array',
        'images' => 'array',
    ];

    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }
}
