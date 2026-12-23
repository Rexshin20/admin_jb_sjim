<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Setting extends Model
{
    protected $fillable = ['key', 'value'];

    public const NUMERIC_KEYS = ['perPage', 'stockPerPageHome', 'searchPerPage', 'homeStockCount'];

    public const DEFAULTS = [
        'brandName' => 'Sjim',
        'domain' => 'SJIM.WEB.ID',
        'waNumber' => '',
        'japostWaNumber' => '',
        'csNumber' => '',
        'perPage' => 20,
        'stockPerPageHome' => 20,
        'searchPerPage' => 12,
        'homeStockCount' => 20,
        'groupTitle' => 'Gabung Grup Sjim',
        'groupDesc' => '',
    ];
}
