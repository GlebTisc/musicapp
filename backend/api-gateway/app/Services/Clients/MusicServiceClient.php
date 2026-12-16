<?php

namespace App\Services\Clients;

use Illuminate\Http\Client\Response;
use Illuminate\Http\UploadedFile;

class MusicServiceClient extends BaseClient
{
    public function __construct()
    {
        $this->baseUrl = config('microservices.music_service.url');
    }


    /**
     * Get list of categories
     */
    public function getCategory(array $cookies, array $queryParams): Response
    {
        return $this->withCookies($this->jsonClient(), $cookies)
            ->get('/category', $queryParams);
    }


    /**
     * Get a category item
     */
    public function getOneCategory(array $cookies, string $id): Response
    {
        return $this->withCookies($this->jsonClient(), $cookies)
            ->get('/category/' . rawurlencode($id));
    }


    /**
     * Get all categories
     */
    public function getAllCategories(array $cookies): Response
    {
        return $this->withCookies($this->jsonClient(), $cookies)
            ->get('/category/all');
    }


    /**
     * Create a new category
     */
    public function createCategory(array $cookies, array $fields)
    {
        return $this->withCookies($this->jsonClient(), $cookies)
            ->post('/category', $fields);
    }


    /**
     * Update the category
     */
    public function updateCategory(array $cookies, array $fields, string $id)
    {
        return $this->withCookies($this->jsonClient(), $cookies)
            ->patch('/category/' . rawurlencode($id), $fields);
    }


    /**
     * Delete the category
     */
    public function deleteCategory(array $cookies, string $id)
    {
        return $this->withCookies($this->jsonClient(), $cookies)
            ->delete('/category/' . rawurlencode($id));
    }


    /**
     * Get list of music
     */
    public function get(array $cookies, array $queryParams): Response
    {
        return $this->withCookies($this->jsonClient(), $cookies)
            ->get('/music', $queryParams);
    }


    /**
     * Get music file
     */
    public function getOne(array $cookies, string $id): Response
    {
        return $this->withCookies($this->jsonClient(), $cookies)
            ->get('/music/' . rawurlencode($id));
    }


    /**
     * Create music
     */
    public function create(array $cookies, array $fields, array $files): Response
    {
        $request = $this->withCookies($this->multipartClient(), $cookies);

        foreach ($files as $name => $file) {
            $request = $request->attach(
                $name,
                fopen($file->getRealPath(), 'r'),
                $file->getClientOriginalName(),
                ['Content-Type' => $file->getMimeType() ?? 'application/octet-stream'],
            );
        }

        return $request->post('/music', $fields);
    }


    /**
     * Update music
     */
    public function update(array $cookies, array $fields, string $id): Response
    {
        return $this->withCookies($this->jsonClient(), $cookies)
            ->patch('/music/' . rawurlencode($id), $fields);
    }


    /**
     * Update music
     */
    public function updateFull(array $cookies, array $fields, array $files, string $id): Response
    {
        $request = $this->withCookies($this->multipartClient(), $cookies);

        foreach ($files as $name => $file) {
            $request = $request->attach(
                $name,
                fopen($file->getRealPath(), 'r'),
                $file->getClientOriginalName(),
                ['Content-Type' => $file->getMimeType() ?? 'application/octet-stream'],
            );
        }

        return $request->post('/music/' . rawurlencode($id), $fields);
    }


    /**
     * Replace file of music 
     */
    public function replaceFile(array $cookies, UploadedFile $file, string $id): Response
    {
        return $this->withCookies($this->multipartClient(), $cookies)
            ->attach(
                'file',
                fopen($file->getRealPath(), 'r'),
                $file->getClientOriginalName(),
                ['Content-Type' => $file->getMimeType() ?? 'application/octet-stream'],
            )
            ->post('/music/' . rawurlencode($id) . '/file');
    }


    /**
     * Reaplce music cover
     */
    public function replaceCover(array $cookies, UploadedFile $file, string $id): Response
    {
        return $this->withCookies($this->multipartClient(), $cookies)
            ->attach(
                'cover',
                fopen($file->getRealPath(), 'r'),
                $file->getClientOriginalName(),
                ['Content-Type' => $file->getMimeType() ?? 'application/octet-stream'],
            )
            ->post('/music/' . rawurlencode($id) . '/cover');
    }


    /**
     * Remove music
     */
    public function delete(array $cookies, string $id): Response
    {
        return $this->withCookies($this->jsonClient(), $cookies)
            ->delete('/music/' . rawurlencode($id));
    }


    /**
     * Like music
     */
    public function like(array $cookies, string $id): Response
    {
        return $this->withCookies($this->jsonClient(), $cookies)
            ->post('/music/' . rawurlencode($id) . '/like');
    }


    /**
     * Remove like from music
     */
    public function unlike(array $cookies, string $id): Response
    {
        return $this->withCookies($this->jsonClient(), $cookies)
            ->delete('/music/' . rawurlencode($id) . '/like');
    }


    /**
     * Add a view to music
     */
    public function view(array $cookies, string $id): Response
    {
        return $this->withCookies($this->jsonClient(), $cookies)
            ->post('/music/' . rawurlencode($id) . '/view');
    }


    /**
     * Check if music is liked
     */
    public function liked(array $cookies, array $queryParams): Response
    {
        return $this->withCookies($this->jsonClient(), $cookies)
            ->get('/music/liked', $queryParams);
    }


    /**
     * Get the most viewed songs
     */
    public function popular(array $cookies): Response
    {
        return $this->withCookies($this->jsonClient(), $cookies)
            ->get('/music/popular');
    }


    /**
     * Get the most liked songs
     */
    public function mostLiked(array $cookies): Response
    {
        return $this->withCookies($this->jsonClient(), $cookies)
            ->get('/music/liked-most');
    }


    /**
     * Get music per category
     */
    public function byCategory(array $cookies, string $categoryId): Response
    {
        return $this->withCookies($this->jsonClient(), $cookies)
            ->get('/music/by-category/' . rawurlencode($categoryId));
    }


    /**
     * Get random categories
     */
    public function randomCategories(array $cookies): Response
    {
        return $this->withCookies($this->jsonClient(), $cookies)
            ->get('/category/random');
    }


    /**
     * Get comments for the song
     */
    public function getComments(array $cookies, string $musicId, array $query): Response
    {
        return $this->withCookies($this->jsonClient(), $cookies)
            ->get('/music/' . rawurlencode($musicId) . '/comments', $query);
    }


    /**
     * Create the comment
     */
    public function createComment(array $cookies, string $musicId, array $fields): Response
    {
        return $this->withCookies($this->jsonClient(), $cookies)
            ->post('/music/' . rawurlencode($musicId) . '/comments', $fields);
    }


    /**
     * Update the comment
     */
    public function updateComment(array $cookies, string $musicId, string $commentId, array $fields): Response
    {
        return $this->withCookies($this->jsonClient(), $cookies)
            ->patch('/music/' . rawurlencode($musicId) . '/comments/' . rawurlencode($commentId), $fields);
    }


    /**
     * Update a username in all user's comments
     */
    public function updateCommentsUsername(array $cookies, string $userId, string $username): Response
    {
        return $this->withCookies($this->jsonClient(), $cookies)
            ->patch('/comment/by-user/' . rawurlencode($userId) . '/username', ['username' => $username]);
    }


    /**
     * Delete the comment
     */
    public function deleteComment(array $cookies, string $musicId, string $commentId): Response
    {
        return $this->withCookies($this->jsonClient(), $cookies)
            ->delete('/music/' . rawurlencode($musicId) . '/comments/' . rawurlencode($commentId));
    }


    /**
     * Get list of playlists
     */
    public function getPlaylists(array $cookies): Response
    {
        return $this->withCookies($this->jsonClient(), $cookies)
            ->get('/playlist');
    }


    /**
     * Create a playlist
     */
    public function createPlaylist(array $cookies, array $fields): Response
    {
        return $this->withCookies($this->jsonClient(), $cookies)
            ->post('/playlist', $fields);
    }


    /**
     * Get a playlist info
     */
    public function getPlaylist(array $cookies, string $playlistId): Response
    {
        return $this->withCookies($this->jsonClient(), $cookies)
            ->get('/playlist/' . rawurlencode($playlistId));
    }


    /**
     * Update the playlist
     */
    public function updatePlaylist(array $cookies, string $playlistId, array $fields): Response
    {
        return $this->withCookies($this->jsonClient(), $cookies)
            ->patch('/playlist/' . rawurlencode($playlistId), $fields);
    }


    /**
     * Delete the playlist
     */
    public function deletePlaylist(array $cookies, string $playlistId): Response
    {
        return $this->withCookies($this->jsonClient(), $cookies)
            ->delete('/playlist/' . rawurlencode($playlistId));
    }


    /**
     * Add music track to the playlist
     */
    public function addTrackToPlaylist(array $cookies, string $playlistId, array $fields): Response
    {
        return $this->withCookies($this->jsonClient(), $cookies)
            ->post('/playlist/' . rawurlencode($playlistId) . '/tracks', $fields);
    }


    /**
     * Delete the music track from the playlist
     */
    public function removeTrackFromPlaylist(array $cookies, string $playlistId, string $musicId): Response
    {
        return $this->withCookies($this->jsonClient(), $cookies)
            ->delete('/playlist/' . rawurlencode($playlistId) . '/tracks/' . rawurlencode($musicId));
    }


    /**
     * Get user's liked playlist
     */
    public function getLikedPlaylist(array $cookies): Response
    {
        return $this->withCookies($this->jsonClient(), $cookies)
            ->get('/playlist/liked');
    }


    /**
     * Soft delete user's playlists
     */
    public function softDeletePlaylistsByUser(array $cookies, string $userId): Response
    {
        return $this->withCookies($this->jsonClient(), $cookies)
            ->post('/playlist/by-user/' . rawurlencode($userId) . '/delete');
    }


    /**
     * Restore deleted user's playlist
     */
    public function restoreDeletedPlaylistsByUser(array $cookies, string $userId, string $startedAt): Response
    {
        return $this->withCookies($this->jsonClient(), $cookies)
            ->post('/playlist/by-user/' .  rawurlencode($userId) . '/restore', ['startedAt' => $startedAt]);
    }


    /**
     * Hard delete user's playlists
     */
    public function hardDeletePlaylistsByUser(array $cookies, string $userId): Response
    {
        return $this->withCookies($this->jsonClient(), $cookies)
            ->delete('/playlist/by-user/' . rawurlencode($userId));
    }


    /**
     * Soft delete user's comments
     */
    public function softDeleteCommentsByUser(array $cookies, string $userId): Response
    {
        return $this->withCookies($this->jsonClient(), $cookies)
            ->post('/comment/by-user/' . rawurlencode($userId) . '/delete');
    }


    /**
     * Restore deleted user's comments
     */
    public function restoreDeletedCommentsByUser(array $cookies, string $userId, string $startedAt): Response
    {
        return $this->withCookies($this->jsonClient(), $cookies)
            ->post('/comment/by-user/' .  rawurlencode($userId) . '/restore', ['startedAt' => $startedAt]);
    }


    /**
     * Hard delete user's comments
     */
    public function hardDeleteCommentsByUser(array $cookies, string $userId): Response
    {
        return $this->withCookies($this->jsonClient(), $cookies)
            ->delete('/comment/by-user/' . rawurlencode($userId));
    }
}
