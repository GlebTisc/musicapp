<?php

namespace App\Services\Sagas;

use App\Services\Clients\MusicServiceClient;
use App\Services\Clients\UserServiceClient;

class UpdateUsernameSaga extends Saga
{
    public function __construct(
        private readonly string $userId,
        private readonly string $newUsername,
        private readonly array $cookies,
        private readonly UserServiceClient $userClient,
        private readonly MusicServiceClient $musicClient,
    ) {}

    public function execute(): SagaResult
    {
        try {
            // Step 1: read old username
            $res = $this->userClient->getOne($this->cookies, $this->userId);
            if (!$res->successful()) {
                return SagaResult::failure('User not found');
            }
            $oldUsername = $res->json('data.username');

            if ($oldUsername === $this->newUsername) {
                return SagaResult::success();
            }

            // Step 2: update user-service username
            $res = $this->userClient->update($this->cookies, ['username' => $this->newUsername], $this->userId);
            if (!$res->successful()) {
                return SagaResult::failure('Failed to update username: ' . $res['message']);
            }
            $this->steps[] = 'update_user_username';
            $this->onRollback(
                'revert_username',
                fn() =>
                $this->userClient->update($this->cookies, ['username' => $oldUsername], $this->userId)
            );

            // Step 3: update username in comments
            $res = $this->musicClient->updateCommentsUsername($this->cookies, $this->userId, $this->newUsername);
            if (!$res->successful()) {
                return SagaResult::failure(
                    'Failed to update username in comments: ' . $res['message'],
                    $this->steps,
                    $this->compensate()
                );
            }
            $this->steps[] = 'update_comments_username';

            return SagaResult::success(steps: $this->steps);
        } catch (\Throwable $e) {
            return SagaResult::failure($e->getMessage(), $this->steps, $this->compensate());
        }
    }
}
