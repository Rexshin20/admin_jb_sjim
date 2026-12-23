<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Banner extends Model
{
    protected $fillable = ['public_id', 'image', 'alt', 'sort_order'];
}
