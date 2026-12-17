<?php

use App\Http\Controllers\Proxy\CategoryServiceProxyController;
use App\Http\Controllers\Proxy\CommentServiceProxyController;
use App\Http\Controllers\Proxy\MusicServiceProxyController;
use App\Http\Controllers\Proxy\PlaylistServiceProxyController;
use App\Http\Controllers\Proxy\UserServiceProxyController;
use Illuminate\Support\Facades\Route;

Route::prefix('/auth')->middleware('throttle:strict')->group(function () {
    Route::post('/register', [UserServiceProxyController::class, 'register']);
    Route::post('/login', [UserServiceProxyController::class, 'login']);
    Route::post('/refresh', [UserServiceProxyController::class, 'refresh']);
});

Route::prefix('/user')->middleware('throttle:api')->group(function () {
    Route::get('/me', [UserServiceProxyController::class, 'me']);
    Route::post('/logout', [UserServiceProxyController::class, 'logout']);
    Route::get('/', [UserServiceProxyController::class, 'get']);
    Route::get('/getOne/{id}', [UserServiceProxyController::class, 'getOne'])
        ->where('id', '[a-f0-9]{24}');
    Route::post('/create', [UserServiceProxyController::class, 'create']);
    Route::patch('/update/{id}', [UserServiceProxyController::class, 'update'])
        ->where('id', '[a-f0-9]{24}');
    Route::delete('/{id}', [UserServiceProxyController::class, 'delete'])
        ->where('id', '[a-f0-9]{24}');
});

Route::prefix('/category')->middleware('throttle:api')->group(function () {
    Route::get('/', [CategoryServiceProxyController::class, 'get']);
    Route::get('/random',  [CategoryServiceProxyController::class, 'random']);
    Route::get('/all', [CategoryServiceProxyController::class, 'getAll']);
    Route::post('/', [CategoryServiceProxyController::class, 'create'])->middleware('checkToken');
    Route::get('/{id}', [CategoryServiceProxyController::class, 'getOne'])
        ->where('id', '[a-f0-9]{24}');
    Route::patch('/{id}', [CategoryServiceProxyController::class, 'update'])
        ->middleware('checkToken')
        ->where('id', '[a-f0-9]{24}');
    Route::delete('/{id}', [CategoryServiceProxyController::class, 'delete'])
        ->middleware('checkToken')
        ->where('id', '[a-f0-9]{24}');
});

Route::prefix('/music/{id}/comments')
    ->where(['id' => '[a-f0-9]{24}'])
    ->middleware('throttle:api')
    ->group(function () {
        Route::get('/',   [CommentServiceProxyController::class, 'index']);

        Route::middleware('checkToken')->group(function () {
            Route::post('/',  [CommentServiceProxyController::class, 'store']);
            Route::patch('/{commentId}', [CommentServiceProxyController::class, 'update']);
            Route::delete('/{commentId}', [CommentServiceProxyController::class, 'destroy']);
        });
    });

Route::prefix('/music')->middleware('throttle:api')->group(function () {
    Route::get('/',    [MusicServiceProxyController::class, 'get']);
    Route::post('/',      [MusicServiceProxyController::class, 'create']);
    Route::get('/liked',   [MusicServiceProxyController::class, 'liked']);
    Route::get('/popular',     [MusicServiceProxyController::class, 'popular']);
    Route::get('/liked-most',  [MusicServiceProxyController::class, 'mostLiked']);
    Route::get('/{id}', [MusicServiceProxyController::class, 'getOne'])
        ->where('id', '[a-f0-9]{24}');

    Route::patch('/{id}', [MusicServiceProxyController::class, 'update'])
        ->middleware('checkToken')
        ->where('id', '[a-f0-9]{24}');
    Route::post('/{id}',  [MusicServiceProxyController::class, 'updateFull'])
        ->middleware('checkToken')
        ->where('id', '[a-f0-9]{24}');
    Route::post('/{id}/file',  [MusicServiceProxyController::class, 'replaceFile'])
        ->middleware('checkToken')
        ->where('id', '[a-f0-9]{24}');
    Route::post('/{id}/cover', [MusicServiceProxyController::class, 'replaceCover'])
        ->middleware('checkToken')
        ->where('id', '[a-f0-9]{24}');
    Route::delete('/{id}', [MusicServiceProxyController::class, 'delete'])
        ->middleware('checkToken')
        ->where('id', '[a-f0-9]{24}');

    Route::post('/{id}/view', [MusicServiceProxyController::class, 'view'])
        ->where('id', '[a-f0-9]{24}');
    Route::post('/{id}/like', [MusicServiceProxyController::class, 'like'])
        ->middleware('checkToken')
        ->where('id', '[a-f0-9]{24}');
    Route::delete('/{id}/like', [MusicServiceProxyController::class, 'unlike'])
        ->middleware('checkToken')
        ->where('id', '[a-f0-9]{24}');
    Route::get('/by-category/{categoryId}', [MusicServiceProxyController::class, 'byCategory'])
        ->where('categoryId', '[a-f0-9]{24}');
});

Route::prefix('/playlist')->middleware(['throttle:api', 'checkToken'])->group(function () {
    Route::get('/', [PlaylistServiceProxyController::class, 'get']);
    Route::post('/', [PlaylistServiceProxyController::class, 'create']);
    Route::get('/liked', [PlaylistServiceProxyController::class, 'getLikedPlaylist']);
    Route::get('/{id}', [PlaylistServiceProxyController::class, 'getOne'])
        ->where('id', '[a-f0-9]{24}');
    Route::patch('/{id}', [PlaylistServiceProxyController::class, 'update'])
        ->where('id', '[a-f0-9]{24}');
    Route::delete('/{id}', [PlaylistServiceProxyController::class, 'delete'])
        ->where('id', '[a-f0-9]{24}');
    Route::post('/{id}/tracks', [PlaylistServiceProxyController::class, 'addTrack'])
        ->where('id', '[a-f0-9]{24}');
    Route::post('/{id}/tracks/{musicId}', [PlaylistServiceProxyController::class, 'removeTrack'])
        ->where(['id' => '[a-f0-9]{24}', 'musicId' => '[a-f0-9]{24}']);
});
