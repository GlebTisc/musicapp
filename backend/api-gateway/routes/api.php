<?php

use App\Http\Controllers\Proxy\CategoryServiceProxyController;
use App\Http\Controllers\Proxy\MusicServiceProxyController;
use App\Http\Controllers\Proxy\UserServiceProxyController;
use Illuminate\Support\Facades\Route;

Route::middleware('proxy')->group(function () {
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
            ->where('id', '[a-zA-Z0-9_]{1,64}');
        Route::post('/create', [UserServiceProxyController::class, 'create']);
        Route::patch('/update/{id}', [UserServiceProxyController::class, 'update'])
            ->where('id', '[a-zA-Z0-9_]{1,64}');
        Route::delete('/{id}', [UserServiceProxyController::class, 'delete'])
            ->where('id', '[a-zA-Z0-9_]{1,64}');
    });

    Route::prefix('/category')->middleware('throttle:api')->group(function () {
        Route::get('/', [CategoryServiceProxyController::class, 'get']);
        Route::get('/{id}', [CategoryServiceProxyController::class, 'getOne'])
            ->where('id', '[a-f0-9]{1,64}');
        Route::get('/all', [CategoryServiceProxyController::class, 'getAll']);
        Route::post('/', [CategoryServiceProxyController::class, 'create']);
        Route::patch('/{id}', [CategoryServiceProxyController::class, 'update'])
            ->where('id', '[a-f0-9]{1,64}');
        Route::delete('/{id}', [CategoryServiceProxyController::class, 'delete'])
            ->where('id', '[a-f0-9]{1,64}');
    });

    Route::prefix('/music')->middleware('throttle:api')->group(function () {
        Route::get('/',    [MusicServiceProxyController::class, 'get']);
        Route::get('/{id}', [MusicServiceProxyController::class, 'getOne'])
            ->where('id', '[a-f0-9]{1,64}');
        Route::post('/',      [MusicServiceProxyController::class, 'create']);
        Route::patch('/{id}', [MusicServiceProxyController::class, 'update'])
            ->where('id', '[a-f0-9]{1,64}');
        Route::post('/{id}/file',  [MusicServiceProxyController::class, 'replaceFile'])
            ->where('id', '[a-f0-9]{1,64}');
        Route::post('/{id}/cover', [MusicServiceProxyController::class, 'replaceCover'])
            ->where('id', '[a-f0-9]{1,64}');
        Route::delete('/{id}', [MusicServiceProxyController::class, 'delete'])
            ->where('id', '[a-f0-9]{1,64}');
    });
});
