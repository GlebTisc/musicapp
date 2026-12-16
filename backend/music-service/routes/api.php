<?php

use App\Http\Controllers\CategoryController;
use App\Http\Controllers\CommentController;
use App\Http\Controllers\MusicController;
use App\Http\Controllers\PlaylistController;
use App\Models\Playlist;
use Illuminate\Support\Facades\Route;

Route::get('/category',        [CategoryController::class, 'index']);
Route::get('/category/all',    [CategoryController::class, 'all']);
Route::get('/category/random', [CategoryController::class, 'random']);
Route::get('/category/{id}',   [CategoryController::class, 'show'])
    ->where('id', '[a-f0-9]{24}');

Route::get('/music/popular',    [MusicController::class, 'popular']);
Route::get('/music/liked-most', [MusicController::class, 'mostLiked']);
Route::get('/music/by-category/{categoryId}', [MusicController::class, 'byCategory'])
    ->where('categoryId', '[a-f0-9]{24}');

// routes, where guest functionality is needed
Route::middleware('optional-auth')->group(function () {
    Route::get('/music',         [MusicController::class, 'index']);
    Route::get('/music/{id}',    [MusicController::class, 'show'])
        ->where('id', '[a-f0-9]{24}');
    Route::post('/music/{id}/view', [MusicController::class, 'view'])
        ->where('id', '[a-f0-9]{24}');
    Route::get('/music/{id}/comments', [CommentController::class, 'index'])
        ->where('id', '[a-f0-9]{24}');
});

// authenticated user
Route::middleware('jwt')->group(function () {
    Route::get('/music/liked',       [MusicController::class, 'liked']);
    Route::post('/music/{id}/like',  [MusicController::class, 'like'])
        ->where('id', '[a-f0-9]{24}');
    Route::delete('/music/{id}/like', [MusicController::class, 'unlike'])
        ->where('id', '[a-f0-9]{24}');

    Route::post('/music/{id}/comments', [CommentController::class, 'store'])
        ->where('id', '[a-f0-9]{24}');
    Route::patch('/music/{id}/comments/{commentId}', [CommentController::class, 'update'])
        ->where(['id' => '[a-f0-9]{24}', 'commentId' => '[a-f0-9]{24}']);

    // playlist functionality
    Route::prefix('/playlist')->group(function () {
        Route::get('/',               [PlaylistController::class, 'index']);
        Route::post('/',              [PlaylistController::class, 'store']);
        Route::get('/liked',          [PlaylistController::class, 'liked']);
        Route::get('/{id}',           [PlaylistController::class, 'show'])
            ->where('id', '[a-f0-9]{24}');
        Route::patch('/{id}',         [PlaylistController::class, 'update'])
            ->where('id', '[a-f0-9]{24}');
        Route::delete('/{id}',        [PlaylistController::class, 'destroy'])
            ->where('id', '[a-f0-9]{24}');
        Route::post('/{id}/tracks',   [PlaylistController::class, 'addTrack'])
            ->where('id', '[a-f0-9]{24}');
        Route::delete('/{id}/tracks/{musicId}', [PlaylistController::class, 'removeTrack'])
            ->where(['id' => '[a-f0-9]{24}', 'musicId' => '[a-f0-9]{24}']);
    });
});

// admin routes
Route::middleware(['jwt', 'admin'])->group(function () {
    Route::post('/category',        [CategoryController::class, 'store']);
    Route::patch('/category/{id}',  [CategoryController::class, 'update'])
        ->where('id', '[a-f0-9]{24}');
    Route::delete('/category/{id}', [CategoryController::class, 'destroy'])
        ->where('id', '[a-f0-9]{24}');

    Route::post('/music',        [MusicController::class, 'store']);
    Route::patch('/music/{id}',  [MusicController::class, 'update'])
        ->where('id', '[a-f0-9]{24}');
    Route::post('/music/{id}',  [MusicController::class, 'updateFull'])
        ->where('id', '[a-f0-9]{24}');
    Route::delete('/music/{id}', [MusicController::class, 'destroy'])
        ->where('id', '[a-f0-9]{24}');

    Route::post('/music/{id}/file',  [MusicController::class, 'replaceFile'])
        ->where('id', '[a-f0-9]{24}');
    Route::post('/music/{id}/cover', [MusicController::class, 'replaceCover'])
        ->where('id', '[a-f0-9]{24}');

    Route::delete('/music/{id}/comments/{commentId}', [CommentController::class, 'destroy'])
        ->where(['id' => '[a-f0-9]{24}', 'commentId' => '[a-f0-9]{24}']);

    Route::where(['userId' => '[a-f0-9]{24}'])->group(function () {
        Route::post('/playlist/by-user/{userId}/restore', [PlaylistController::class, 'restoreByUser']);
        Route::post('/playlist/by-user/{userId}/delete', [PlaylistController::class, 'softDeleteByUser']);
        Route::delete('/playlist/by-user/{userId}', [PlaylistController::class, 'hardDeleteByUser']);

        Route::patch('/comment/by-user/{userId}/username', [CommentController::class, 'updateCommentUsernameByUser']);
        Route::post('/comment/by-user/{userId}/restore', [CommentController::class, 'restoreByUser']);
        Route::post('/comment/by-user/{userId}/delete', [CommentController::class, 'softDeleteByUser']);
        Route::delete('/comment/by-user/{userId}', [CommentController::class, 'hardDeleteByUser']);
    });
});
