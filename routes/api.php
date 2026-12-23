<?php

use App\Http\Controllers\Api\HealthController;
use App\Http\Controllers\Api\PublicDataController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
|
| Endpoint publik (tanpa login) untuk situs utama Sjim dan health check.
|
*/

Route::get('/health', HealthController::class)->name('api.health');
Route::get('/public/data', PublicDataController::class)
    ->middleware('throttle:120,1')
    ->name('api.public.data');
