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
            ->post('/category/create', $fields);
    }


    /**
     * Update the category
     */
    public function updateCategory(array $cookies, array $fields, string $id)
    {
        return $this->withCookies($this->jsonClient(), $cookies)
            ->patch('/category/update/' . rawurlencode($id), $fields);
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
}
