<?php

use App\Http\Controllers\AdminController;
use App\Http\Controllers\Api\AccountController;
use App\Http\Controllers\Api\AdminDataController;
use App\Http\Controllers\Api\UploadController;
use App\Http\Controllers\AuthController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| Web Routes
|--------------------------------------------------------------------------
|
| Panel admin (SPA ringan) + API admin. API admin sengaja berada di grup
| "web" agar memakai sesi login dan proteksi CSRF yang sama dengan panel.
|
*/

Route::get('/login', [AuthController::class, 'showLogin'])->name('login');
Route::post('/login', [AuthController::class, 'login'])
    ->middleware('throttle:10,1')
    ->name('login.attempt');
Route::post('/logout', [AuthController::class, 'logout'])->name('logout');

Route::middleware('auth')->group(function () {
    Route::get('/admin', [AdminController::class, 'dashboard'])->name('admin');
    Route::get('/admin/manage', [AdminController::class, 'manage'])->name('admin.manage');

    Route::prefix('api/admin')->name('api.admin.')->group(function () {
        Route::get('/data', [AdminDataController::class, 'show'])->name('data.show');
        Route::post('/data', [AdminDataController::class, 'update'])->name('data.update');
        Route::post('/upload', [UploadController::class, 'store'])->name('upload');
        Route::post('/password', [AuthController::class, 'updatePassword'])->name('password.update');
        Route::get('/account', [AccountController::class, 'show'])->name('account.show');
        Route::post('/account', [AccountController::class, 'update'])->name('account.update');
    });
});

Route::get('/', fn () => redirect()->route('admin'))->name('home');
