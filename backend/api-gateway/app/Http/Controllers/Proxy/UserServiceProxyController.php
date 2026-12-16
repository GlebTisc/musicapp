<?php

namespace App\Http\Controllers\Proxy;

use App\Http\Controllers\Controller;
use App\Services\Clients\MusicServiceClient;
use App\Services\Clients\UserServiceClient;
use App\Services\Sagas\DeleteUserSaga;
use App\Services\Sagas\UpdateUsernameSaga;
use Illuminate\Http\Request;

class UserServiceProxyController extends Controller
{
    public function __construct(private UserServiceClient $client) {}


    /**
     * POST /auth/register
     */
    public function register(Request $request)
    {
        return $this->proxyResponse($this->client->register($request->only(['email', 'username', 'password'])));
    }


    /**
     * POST /auth/login
     */
    public function login(Request $request)
    {
        return $this->proxyResponse($this->client->login($request->only(['username', 'password'])));
    }


    /**
     * POST /auth/refresh
     */
    public function refresh(Request $request)
    {
        return $this->proxyResponse($this->client->refresh($request->cookies->all()));
    }


    /**
     * GET /user/me
     */
    public function me(Request $request)
    {
        return $this->proxyResponse($this->client->me($request->cookies->all()));
    }


    /**
     * POST /user/logout
     */
    public function logout(Request $request)
    {
        return $this->proxyResponse($this->client->logout($request->cookies->all()));
    }


    /**
     * GET /user
     */
    public function get(Request $request)
    {
        $queryParams = $request->only(['page', 'search']);
        return $this->proxyResponse($this->client->get($request->cookies->all(), $queryParams));
    }


    /**
     * GET /user/getOne/{id}
     */
    public function getOne(Request $request, string $id)
    {
        return $this->proxyResponse($this->client->getOne($request->cookies->all(), $id));
    }


    /**
     * POST /user/create
     */
    public function create(Request $request)
    {
        return $this->proxyResponse($this->client->create(
            $request->cookies->all(),
            $request->only(['username', 'email', 'password', 'role'])
        ));
    }


    /**
     * PATCH /user/update/{id}
     */
    public function update(Request $request, string $id)
    {
        $data = $request->only(['username', 'email', 'role']);

        // check if username exists
        if (!empty($data['username'])) {
            $saga = new UpdateUsernameSaga(
                $id,
                $data['username'],
                $request->cookies->all(),
                app(UserServiceClient::class),
                app(MusicServiceClient::class)
            );

            $result = $saga->execute();

            if (!$result->success) {
                response()->json([
                    'error'   => 'SagaFailed',
                    'message' => $result->error,
                    'status'  => 500
                ], 500);
            }

            unset($data['username']);
        }

        if (!empty($data)) {
            $response = $this->proxyResponse($this->client->update($request->cookies->all(), $data, $id));
        }

        return $response ?? response()->json(['status' => 'success']);
    }


    /**
     * DELETE /user/{id}
     */
    public function delete(Request $request, string $id)
    {
        $saga = new DeleteUserSaga($id, $request->cookies->all(), app(UserServiceClient::class), app(MusicServiceClient::class));
        $result = $saga->execute();

        if (!$result->success) {
            return response()->json([
                'error'   => 'SagaFailed',
                'message' => $result->error,
                'status'  => 500,
                'data'    => [
                    'completedSteps' => $result->steps,
                    'compensations'  => $result->compensations
                ]
            ], 500);
        }

        return response()->json(["status" => "success"]);
    }
}
