<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;

class HealthController extends Controller
{
    public function __invoke(): JsonResponse
    {
        return response()->json([
            'ok' => true,
            'app' => 'sjim-admin',
            'framework' => 'Laravel',
            'laravel' => app()->version(),
            'php' => PHP_VERSION,
        ]);
    }
}
