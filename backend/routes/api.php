<?php

use App\Http\Controllers\Api\{ActivityController, AuthController, CategoryController, DashboardController, EventController, RegistrationController, UserController};
use Illuminate\Support\Facades\Route;

// ---------- Publik ----------
Route::middleware('throttle:10,1')->group(function () { // batasi brute-force
    Route::post('auth/register', [AuthController::class, 'register']);
    Route::post('auth/login', [AuthController::class, 'login']);
});
Route::get('events', [EventController::class, 'index']);
Route::get('events/{event}', [EventController::class, 'show'])->whereNumber('event');
Route::get('categories', [CategoryController::class, 'index']);

// ---------- Harus login (JWT) ----------
Route::middleware('auth:jwt')->group(function () {
    Route::get('auth/me', [AuthController::class, 'me']);
    Route::post('auth/logout', [AuthController::class, 'logout']);
    Route::get('dashboard', [DashboardController::class, 'index']);

    Route::get('my/registrations', [RegistrationController::class, 'mine']);
    Route::post('events/{event}/register', [RegistrationController::class, 'store']);
    Route::delete('events/{event}/register', [RegistrationController::class, 'destroy']);

    // ---------- Khusus admin ----------
    Route::middleware('role:admin')->group(function () {
        Route::post('events', [EventController::class, 'store']);
        Route::put('events/{event}', [EventController::class, 'update']);
        Route::delete('events/{event}', [EventController::class, 'destroy']);

        Route::post('categories', [CategoryController::class, 'store']);
        Route::put('categories/{category}', [CategoryController::class, 'update']);
        Route::delete('categories/{category}', [CategoryController::class, 'destroy']);

        Route::get('users', [UserController::class, 'index']);
        Route::put('users/{user}', [UserController::class, 'update']);
        Route::delete('users/{user}', [UserController::class, 'destroy']);

        Route::get('activity-logs', [ActivityController::class, 'index']);
    });
});

// ---------- Skenario uji 5xx (hanya local/testing) ----------
if (app()->environment(['local', 'testing'])) {
    Route::get('debug/server-error', fn () => throw new RuntimeException('Simulasi error server (500)'));
}
