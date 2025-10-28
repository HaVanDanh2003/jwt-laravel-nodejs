<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;

// Routes cho authentication
Route::get('/login', [AuthController::class, 'showLoginForm'])->name('login');
Route::post('/login', [AuthController::class, 'login']);
Route::get('/logout', [AuthController::class, 'logout'])->name('logout');

// Routes cho app (cần đăng nhập)
Route::middleware('auth')->group(function () {
    Route::get('/welcome', function () {
        return view('welcome');
    });
});
