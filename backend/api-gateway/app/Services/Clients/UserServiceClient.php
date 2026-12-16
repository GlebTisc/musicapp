<?php

namespace App\Services\Clients;

use Illuminate\Http\Client\Response;

class UserServiceClient extends BaseClient
{
    public function __construct()
    {
        $this->baseUrl = config('microservices.user_service.url');
    }


    /**
     * Login request to user service
     */
    public function login(array $credentials)
    {
        return $this->jsonClient()->post("/auth/login", $credentials);
    }


    /**
     * Registration request to user service
     */
    public function register(array $credentials)
    {
        return $this->jsonClient()->post("/auth/register", $credentials);
    }


    /**
     * Refresh JWT token
     */
    public function refresh(array $cookies = []): Response
    {
        return $this->withCookies($this->jsonClient(), $cookies)
            ->post('/auth/refresh');
    }


    /**
     * Get user info
     */
    public function me(array $cookies = []): Response
    {
        return $this->withCookies($this->jsonClient(), $cookies)
            ->get('/user/me');
    }


    /**
     * Logout user
     */
    public function logout(array $cookies = []): Response
    {
        return $this->withCookies($this->jsonClient(), $cookies)
            ->post('/user/logout');
    }


    /**
     * Get list of users
     */
    public function get(array $cookies, array $queryParams): Response
    {
        return $this->withCookies($this->jsonClient(), $cookies)
            ->get('/user/get', $queryParams);
    }


    /**
     * Get user by id
     */
    public function getOne(array $cookies, string $id): Response
    {
        return $this->withCookies($this->jsonClient(), $cookies)
            ->get("/user/getOne/" . rawurlencode($id));
    }


    /**
     * Create new user
     */
    public function create(array $cookies, array $credentials): Response
    {
        return $this->withCookies($this->jsonClient(), $cookies)
            ->post("/user/create", $credentials);
    }


    /**
     * Update the user
     */
    public function update(array $cookies, array $credentials, string $id): Response
    {
        return $this->withCookies($this->jsonClient(), $cookies)
            ->patch("/user/update/" . rawurlencode($id), $credentials);
    }


    /**
     * Soft delete the user
     */
    public function softDelete(array $cookies, string $id): Response
    {
        return $this->withCookies($this->jsonClient(), $cookies)
            ->post('/user/' . rawurlencode($id) . '/soft-delete');
    }


    /**
     * Restore deleted user
     */
    public function restore(array $cookies, string $id): Response
    {
        return $this->withCookies($this->jsonClient(), $cookies)
            ->post('/user/' . rawurlencode($id) . '/restore');
    }


    /**
     * Hard delete the user
     */
    public function hardDelete(array $cookies, string $id): Response
    {
        return $this->withCookies($this->jsonClient(), $cookies)
            ->delete('/user/' . rawurlencode($id) . '/hard-delete');
    }
}
