<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\StoreDataService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AdminDataController extends Controller
{
    public function __construct(private readonly StoreDataService $store) {}

    public function show(): JsonResponse
    {
        return response()->json(['ok' => true, 'data' => $this->store->data()]);
    }

    public function update(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'data' => ['required', 'array'],
            'data.config' => ['present', 'array'],
            'data.products' => ['present', 'array', 'max:5000'],
            'data.categories' => ['present', 'array', 'max:1000'],
            'data.banners' => ['present', 'array', 'max:1000'],
            'data.groups' => ['present', 'array', 'max:1000'],
            'data.rentals' => ['present', 'array', 'max:5000'],
            'data.japosts' => ['present', 'array', 'max:5000'],
        ]);

        $saved = $this->store->sync($validated['data']);

        return response()->json(['ok' => true, 'data' => $saved]);
    }
}
