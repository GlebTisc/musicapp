<?php

namespace App\Http\Controllers;

use App\Http\Requests\IndexMusicRequest;
use App\Http\Requests\ReplaceMusicCoverRequest;
use App\Http\Requests\ReplaceMusicFileRequest;
use App\Http\Requests\StoreMusicRequest;
use App\Http\Requests\UpdateMusicFullRequest;
use App\Http\Requests\UpdateMusicRequest;
use App\Http\Resources\MusicResource;
use App\Models\Category;
use App\Models\Like;
use App\Models\Music;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;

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

        $query = Music::with('category');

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

        $userId = $request->attributes->get('user')['id'] ?? null;
        if ($userId && empty($items) === false) {
            $musicIds = $items->pluck('_id')->map(fn($id) => (string) $id)->toArray();
            $likedIds = Like::where('user_id', $userId)
                ->whereIn('music_id', $musicIds)
                ->pluck('music_id')
                ->toArray();

            $items->each(function ($m) use ($likedIds) {
                $m->liked_by_me = in_array((string) $m->_id, $likedIds, true);
            });
        }

        return response()->json([
            'status' => 'success',
            'data' => [
                'items' => MusicResource::collection($items),
                'total' => $total,
            ],
        ]);
    }


    /**
     * Get music
     */
    public function show(Request $request, string $id): JsonResponse
    {
        $music = Music::with('category')->findOrFail($id);
        $userId = $request->attributes->get('user')['id'] ?? null;

        $music->guest_views_remaining = !$userId
            ? $this->getGuestRemaining($request)
            : null;

        if ($userId) {
            $music->liked_by_me = Like::where('user_id', $userId)
                ->where('music_id', $id)
                ->exists();
        }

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
            'url'       => $audioUrl,
            'cover_url' => $coverUrl,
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

        $this->deleteStoredFile($music->url);

        $path = $request->file('file')->store('music', 'public');
        $music->url = $path;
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

        $this->deleteStoredFile($music->cover_url);

        $path = $request->file('cover')->store('covers', 'public');
        $music->cover_url = $path;
        $music->save();

        return response()->json([
            'status' => 'success',
            'data' => new MusicResource($music->load('category')),
        ]);
    }


    /**
     * Update music meta information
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
            $this->deleteStoredFile($music->url);
            $data['url'] = $request->file('file')->store('music', 'public');
        }

        // replace cover if new cover uploaded
        if ($request->hasFile('cover')) {
            $this->deleteStoredFile($music->cover_url);
            $data['cover_url'] = $request->file('cover')->store('covers', 'public');
        }

        $music->fill($data)->save();

        return response()->json([
            'status' => 'success',
            'data' => new MusicResource($music->load('category')),
        ]);
    }


    /**
     * Update music inluding file and cover
     */
    public function updateFull(UpdateMusicFullRequest $request, string $id): JsonResponse
    {
        $music = Music::findOrFail($id);

        // update music meta information
        $data = $request->safe()->except(['file', 'cover']);

        if (array_key_exists('category_id', $data)) {
            $this->ensureCategoryExists($data['category_id']);
        }

        // replace audio file
        if ($request->hasFile('file')) {
            $this->deleteStoredFile($music->url);
            $data['url'] = $request->file('file')->store('music', 'public');
        }

        // replace music cover
        if ($request->hasFile('cover')) {
            $this->deleteStoredFile($music->cover_url);
            $data['cover_url'] = $request->file('cover')->store('covers', 'public');
        }

        $music->fill($data)->save();

        return response()->json([
            'status' => 'success',
            'data'   => new MusicResource($music->load('category')),
        ]);
    }


    /**
     * Delete music
     */
    public function destroy(string $id): JsonResponse
    {
        $music = Music::findOrFail($id);

        $this->deleteStoredFile($music->url);
        $this->deleteStoredFile($music->cover_url);

        $music->delete();

        return response()->json(['status' => 'success']);
    }


    /**
     * Like music
     */
    public function like(Request $request, string $id): JsonResponse
    {
        $userId = $request->attributes->get('user')['id'] ?? null;
        if (!$userId) abort(401, 'Authentication required');

        $music = Music::findOrFail($id);

        $like = Like::updateOrCreate(
            ['user_id' => $userId, 'music_id' => $id],
            [],
        );

        if ($like->wasRecentlyCreated) {
            Music::where('_id', $id)->increment('likes_count');
        }

        return response()->json([
            'status' => 'success',
            'data' => [
                'liked'       => true,
                'likes_count' => $music->fresh()->likes_count,
            ],
        ]);
    }


    /**
     * Unlike music
     */
    public function unlike(Request $request, string $id): JsonResponse
    {
        $userId = $request->attributes->get('user')['id'] ?? null;
        if (!$userId) abort(401, 'Authentication required');

        $music = Music::findOrFail($id);

        $deleted = Like::where('user_id', '=', $userId)
            ->where('music_id', '=', $id)
            ->delete();

        if ($deleted > 0) {
            Music::where('_id', $id)
                ->where('likes_count', '>', 0)
                ->decrement('likes_count');
        }

        return response()->json([
            'status' => 'success',
            'data' => [
                'liked'       => false,
                'likes_count' => $music->fresh()->likes_count,
            ],
        ]);
    }


    /**
     * Add the view to music
     */
    public function view(Request $request, string $id): JsonResponse
    {
        $music = Music::findOrFail($id);
        $userId = $request->attributes->get('user')['id'] ?? null;

        if (!$userId) {
            $limit = (int) config('app.guest_view_limit', 10);
            $key = $this->getGuestKey($request);
            $current = (int) Cache::get($key, 0);

            // check if views for guest have ended
            if ($current >= $limit) {
                return response()->json([
                    'error'   => 'GuestViewLimitReached',
                    'message' => 'You\'ve reached the free listening limit. Sign in to continue.',
                    'status'  => 401,
                    'details'    => ['limit' => $limit],
                ], 401);
            }

            $newCount = $current + 1;
            Cache::put($key, $newCount, now()->addDays(30));

            // increment number of views (1 view from the same user per 10 minutes)
            $dedupeKey = "music:view:{$id}:guest:" . hash('sha256', $request->ip() ?? '');
            if (Cache::add($dedupeKey, true, 600)) {
                Music::where('_id', $id)->increment('views_count');
            }

            return response()->json([
                'status' => 'success',
                'data'   => [
                    'views_count'           => (int) $music->fresh()->views_count,
                    'guest_views_remaining' => max(0, $limit - $newCount),
                ],
            ]);
        }

        $dedupeKey = "music:view:{$id}:user:{$userId}";

        if (Cache::add($dedupeKey, true, 600)) {
            Music::where('_id', $id)->increment('views_count');
        }

        return response()->json([
            'status' => 'success',
            'data' => [
                'views_count' => $music->fresh()->views_count,
                'guest_views_remaining' => null,
            ],
        ]);
    }


    /**
     * Get music that's liked by the user
     */
    public function liked(Request $request): JsonResponse
    {
        $userId = $request->attributes->get('user')['id'] ?? null;
        if (!$userId) abort(401, 'Authentication required');

        $page = max(1, (int) $request->input('page', 1));
        $perPage = 10;

        $musicIds = Like::where('user_id', $userId)
            ->orderBy('created_at', 'desc')
            ->pluck('music_id')
            ->toArray();

        if (empty($musicIds)) {
            return response()->json([
                'status' => 'success',
                'data' => ['items' => [], 'total' => 0],
            ]);
        }

        $query = Music::whereIn('_id', $musicIds)->with('category');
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
    private function deleteStoredFile(?string $path): void
    {
        if (!$path) return;
        if (str_starts_with($path, 'images/')) return;

        $disk = Storage::disk('public');
        if ($disk->exists($path)) {
            $disk->delete($path);
        }
    }


    /**
     * The most viewed songs
     */
    public function popular(Request $request): JsonResponse
    {
        $items = Music::query()
            ->with('category')
            ->orderBy('views_count', 'desc')
            ->orderBy('created_at', 'desc')
            ->limit(20)
            ->get();

        return response()->json([
            'status' => 'success',
            'data'   => ['items' => MusicResource::collection($items), 'total' => $items->count()],
        ]);
    }


    /**
     * The most liked songs
     */
    public function mostLiked(Request $request): JsonResponse
    {
        $items = Music::query()
            ->with('category')
            ->orderBy('likes_count', 'desc')
            ->orderBy('created_at', 'desc')
            ->limit(20)
            ->get();

        return response()->json([
            'status' => 'success',
            'data'   => ['items' => MusicResource::collection($items), 'total' => $items->count()],
        ]);
    }


    /**
     * Get music by category
     */
    public function byCategory(Request $request, string $categoryId): JsonResponse
    {
        if (!Category::where('_id', $categoryId)->exists()) {
            abort(404, 'Category not found');
        }

        $items = Music::query()
            ->with('category')
            ->where('category_id', $categoryId)
            ->orderBy('created_at', 'desc')
            ->limit(20)
            ->get();

        return response()->json([
            'status' => 'success',
            'data'   => ['items' => MusicResource::collection($items), 'total' => $items->count()],
        ]);
    }


    /**
     * Generate key for the guest user
     */
    private function getGuestKey(Request $request): string
    {
        return 'guest_views:' . hash(
            'sha256',
            ($request->ip() ?? '') . '|' . ($request->userAgent() ?? '')
        );
    }


    /**
     * Get views remaining for the guest
     */
    private function getGuestRemaining(Request $request): int
    {
        $count = (int) Cache::get($this->getGuestKey($request), 0);
        return max(0, (int) config('app.guest_view_limit', 10) - $count);
    }
}
