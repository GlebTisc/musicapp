<?php

namespace App\Http\Controllers;

use App\Http\Requests\IndexMusicRequest;
use App\Http\Requests\ReplaceMusicCoverRequest;
use App\Http\Requests\ReplaceMusicFileRequest;
use App\Http\Requests\StoreMusicRequest;
use App\Http\Requests\UpdateMusicRequest;
use App\Http\Resources\MusicResource;
use Category;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;
use Music;

class MusicController extends Controller
{
    /**
     * Get list of categories
     */
    public function index(IndexMusicRequest $request): JsonResponse
    {
        $page = (int) $request->input('page', 1);
        $search = $request->input('search');
        $perPage = 10;

        $query = Music::query()->with('category');

        if ($search !== null) {
            $escaped = preg_quote($search, '/');
            $query->where(function ($q) use ($escaped) {
                $q->where('title', 'regex', "/{$escaped}/i")
                    ->orWhere('artist', 'regex', "/{$escaped}/i");
            });
        }

        $total = $query->count();
        $items = $query->orderBy('created_at', 'desc')
            ->skip(($page - 1) * $perPage)
            ->take($perPage)
            ->get();

        return response()->json([
            'status' => 'success',
            'data' => [
                'items' => MusicResource::collection($items),
                'total' => $total,
            ],
        ]);
    }


    /**
     * Get category
     */
    public function show(string $id): JsonResponse
    {
        $music = Music::with('category')->findOrFail($id);

        return response()->json([
            'status' => 'success',
            'data' => new MusicResource($music),
        ]);
    }


    /**
     * Create new music
     */
    public function store(StoreMusicRequest $request): JsonResponse
    {
        $data = $request->safe()->except(['file', 'cover']);

        $this->ensureCategoryExists($data['category_id']);

        $audioUrl = $request->file('file')->store('music', 'public');
        $coverUrl = $request->hasFile('cover')
            ? $request->file('cover')->store('covers', 'public')
            : null;

        $music = Music::create([
            ...$data,
            'url'       => asset('storage/' . $audioUrl),
            'cover_url' => $coverUrl ? asset('storage/' . $coverUrl) : null,
        ]);

        return response()->json([
            'status' => 'success',
            'data' => new MusicResource($music->load('category')),
        ], 201);
    }


    /**
     * Replace music file
     */
    public function replaceFile(ReplaceMusicFileRequest $request, string $id): JsonResponse
    {
        $music = Music::findOrFail($id);

        $this->deleteStoredFile($music->url, 'music');

        $path = $request->file('file')->store('music', 'public');
        $music->url = asset('storage/' . $path);
        $music->save();

        return response()->json([
            'status' => 'success',
            'data' => new MusicResource($music->load('category')),
        ]);
    }


    /**
     * Replace cover of music
     */
    public function replaceCover(ReplaceMusicCoverRequest $request, string $id): JsonResponse
    {
        $music = Music::findOrFail($id);

        $this->deleteStoredFile($music->cover_url, 'covers');

        $path = $request->file('cover')->store('covers', 'public');
        $music->cover_url = asset('storage/' . $path);
        $music->save();

        return response()->json([
            'status' => 'success',
            'data' => new MusicResource($music->load('category')),
        ]);
    }


    /**
     * Update music
     */
    public function update(UpdateMusicRequest $request, string $id): JsonResponse
    {
        $music = Music::findOrFail($id);
        $data = $request->safe()->except(['file', 'cover']);

        if (array_key_exists('category_id', $data)) {
            $this->ensureCategoryExists($data['category_id']);
        }

        // replace audio if new file uploaded
        if ($request->hasFile('file')) {
            $this->deleteStoredFile($music->url, 'music');
            $path = $request->file('file')->store('music', 'public');
            $data['url'] = asset('storage/' . $path);
        }

        // replace cover if new cover uploaded
        if ($request->hasFile('cover')) {
            $this->deleteStoredFile($music->cover_url, 'music');
            $path = $request->file('cover')->store('covers', 'public');
            $data['cover_url'] = asset('storage/' . $path);
        }

        $music->fill($data)->save();

        return response()->json([
            'status' => 'success',
            'data' => new MusicResource($music->load('category')),
        ]);
    }


    /**
     * Delete music
     */
    public function destroy(string $id): JsonResponse
    {
        $music = Music::findOrFail($id);

        $this->deleteStoredFile($music->url, 'music');
        $this->deleteStoredFile($music->cover_url, 'covers');

        $music->delete();

        return response()->json(['status' => 'success']);
    }


    /**
     * Check if music category exists
     */
    private function ensureCategoryExists(?string $categoryId): void
    {
        if ($categoryId === null) return;

        if (!Category::where('_id', $categoryId)->exists()) {
            throw ValidationException::withMessages([
                'category_id' => ['Category does not exist'],
            ]);
        }
    }


    /**
     * Remove file from the disk
     */
    private function deleteStoredFile(?string $url, string $folder = 'music'): void
    {
        if (!$url) return;

        $storageUrl = asset('storage/' . $folder);
        if (!str_starts_with($url, $storageUrl)) {
            return;
        }

        $relative = ltrim(substr($url, strlen(asset('storage'))), '/');

        $disk = Storage::disk('public');
        if ($disk->exists($relative)) {
            $disk->delete($relative);
        }
    }
}
