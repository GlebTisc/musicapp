<?php

namespace App\Http\Controllers;

use App\Http\Resources\CommentResource;
use App\Models\Comment;
use App\Models\Music;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class CommentController extends Controller
{
    /**
     * Get comments for the song page
     */
    public function index(Request $request, string $id): JsonResponse
    {
        // check if music exists
        Music::findOrFail($id);

        $page    = max(1, (int) $request->input('page', 1));
        $perPage = 10;

        $query = Comment::where('music_id', $id)
            ->orderBy('created_at', 'desc');

        $total    = $query->count();
        $items    = $query->skip(($page - 1) * $perPage)->take($perPage)->get();

        return response()->json([
            'status' => 'success',
            'data'   => [
                'items' => CommentResource::collection($items),
                'total' => $total,
            ],
        ]);
    }


    /**
     * Create a comment
     */
    public function store(Request $request, string $id): JsonResponse
    {
        $user = $request->attributes->get('user');

        Music::findOrFail($id);

        $data = $request->validate([
            'text' => ['required', 'string', 'min:1', 'max:2000'],
        ]);

        $comment = Comment::create([
            'user_id'    => $user['id'],
            'username'   => $user['username'] ?? 'User',
            'music_id'   => $id,
            'text'       => trim($data['text'])
        ]);

        return response()->json([
            'status' => 'success',
            'data'   => new CommentResource($comment),
        ], 201);
    }


    /**
     * Update the comment
     */
    public function update(Request $request, string $id, string $commentId): JsonResponse
    {
        $user = $request->attributes->get('user');
        $comment = Comment::where('music_id', $id)->findOrFail($commentId);

        if ($comment->user_id !== $user['id']) abort(403, 'Forbidden');

        $data = $request->validate([
            'text' => ['required', 'string', 'min:1', 'max:2000'],
        ]);

        $comment->text = trim($data['text']);
        $comment->save();

        return response()->json([
            'status' => 'success',
            'data'   => new CommentResource($comment),
        ]);
    }


    /**
     * Delete the comment
     */
    public function destroy(Request $request, string $id, string $commentId): JsonResponse
    {
        $comment = Comment::where('music_id', $id)->findOrFail($commentId);
        $comment->delete();

        return response()->json(['status' => 'success']);
    }


    /**
     * Update user's username in comments
     */
    public function updateCommentUsernameByUser(Request $request, string $userId): JsonResponse
    {
        $data = $request->validate([
            'username' => ['required', 'string', 'min:2', 'max:50'],
        ]);

        $updated = Comment::withTrashed()->where('user_id', $userId)
            ->update(['username' => $data['username']]);

        return response()->json([
            'status' => 'success',
            'data'   => ['updated'  => $updated]
        ]);
    }


    /**
     * Delete comments by user id (soft delete; sets deleted_at)
     */
    public function softDeleteByUser(Request $request, string $userId): JsonResponse
    {
        $deleted = Comment::where('user_id', $userId)->delete();
        return response()->json([
            'status' => 'success',
            'data'   => ['deleted' => $deleted],
        ]);
    }


    /**
     * Delete comments by user id (hard delete; removes entries entirely)
     */
    public function hardDeleteByUser(Request $request, string $userId): JsonResponse
    {
        $deleted = Comment::withTrashed()->where('user_id', $userId)->forceDelete();
        return response()->json([
            'status' => 'success',
            'data'   => ['deleted' => $deleted],
        ]);
    }


    /**
     * Restore comments by user id
     */
    public function restoreByUser(Request $request, string $userId): JsonResponse
    {
        $data = $request->validate([
            'startedAt' => ['required', 'date_format:Y-m-d\TH:i:s.v\Z']
        ]);

        $startedAt = Carbon::createFromFormat(
            'Y-m-d\TH:i:s.v\Z',
            $data['started_at'],
            'UTC'
        )->utc();

        $restored = Comment::withTrashed()
            ->where('user_id', $userId)
            ->where('deleted_at', '>=', $startedAt)
            ->restore();

        return response()->json([
            'status' => 'success',
            'data'   => ['restored' => $restored],
        ]);
    }
}
