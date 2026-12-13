<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\NoteController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| Offline Notes - REST API  (prefix: /api)
|--------------------------------------------------------------------------
| Public  : ping, register, login
| Private : me, logout, notes CRUD  (header: Authorization: Bearer <token>)
*/

// Used by the mobile app / testers to check that the server is reachable.
Route::get('/ping', fn () => response()->json(['status' => 'ok', 'time' => now()->toISOString()]));

Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login'])->middleware('throttle:10,1');

Route::middleware('auth:sanctum')->group(function () {
    Route::get('/me', [AuthController::class, 'me']);
    Route::post('/logout', [AuthController::class, 'logout']);

    // GET/POST /notes, GET/PUT/PATCH/DELETE /notes/{note}
    Route::apiResource('notes', NoteController::class);
});
