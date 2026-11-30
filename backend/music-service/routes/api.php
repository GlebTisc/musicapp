<?php

use App\Http\Controllers\CategoryController;
use App\Http\Controllers\MusicController;
use Illuminate\Support\Facades\Route;

Route::get('/category',      [CategoryController::class, 'index']);
Route::get('/category/all',      [CategoryController::class, 'all']);
Route::get('/category/{id}', [CategoryController::class, 'show']);
Route::get('/music',         [MusicController::class, 'index']);
Route::get('/music/{id}',    [MusicController::class, 'show']);

// protected routes
Route::middleware(['jwt', 'admin'])->group(function () {
    Route::post('/category',        [CategoryController::class, 'store']);
    Route::patch('/category/{id}',  [CategoryController::class, 'update']);
    Route::delete('/category/{id}', [CategoryController::class, 'destroy']);

    Route::post('/music',        [MusicController::class, 'store']);
    Route::patch('/music/{id}',  [MusicController::class, 'update']);
    Route::delete('/music/{id}', [MusicController::class, 'destroy']);

    Route::post('/music/{id}/file',  [MusicController::class, 'replaceFile']);
    Route::post('/music/{id}/cover', [MusicController::class, 'replaceCover']);
});
