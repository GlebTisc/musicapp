<?php

namespace App\Http\Controllers;

use App\Http\Resources\CommentResource;
use App\Models\Comment;
use App\Models\Music;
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
}
