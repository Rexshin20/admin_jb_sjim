<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\StoreDataService;
use Illuminate\Http\JsonResponse;

class PublicDataController extends Controller
{
    public function __construct(private readonly StoreDataService $store) {}

    public function __invoke(): JsonResponse
    {
        return response()
            ->json(['ok' => true, 'data' => $this->store->data()])
            ->header('Cache-Control', 'no-store, max-age=0');
    }
}
