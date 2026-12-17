<?php

namespace App\Services\Sagas;

use App\Services\Clients\MusicServiceClient;
use App\Services\Clients\UserServiceClient;

class DeleteUserSaga extends Saga
{
    public function __construct(
        private readonly string $userId,
        private readonly array $cookies,
        private readonly UserServiceClient $userClient,
        private readonly MusicServiceClient $musicClient,
    ) {}

    public function execute(): SagaResult
    {
        $startedAt = now()->utc()->format('Y-m-d\TH:i:s.v\Z');

        try {
            // Step 1: soft-delete
            $res = $this->userClient->softDelete($this->cookies, $this->userId);
            if (!$res->successful()) {
                return SagaResult::failure('Failed to soft-delete user: ' . $res['message']);
            }
            $this->steps[] = 'soft_delete_user';
            $this->onRollback(
                'restore_user',
                fn() => $this->userClient->restore($this->cookies, $this->userId)
            );

            // Step 2: soft delete playlists
            $res = $this->musicClient->softDeletePlaylistsByUser($this->cookies, $this->userId);
            if (!$res->successful()) {
                return SagaResult::failure(
                    'Failed to soft delete playlists',
                    $this->steps,
                    $this->compensate()
                );
            }
            $this->steps[] = 'soft_delete_playlists';
            $this->onRollback(
                'restore_playlists',
                fn() => $this->musicClient->restoreDeletedPlaylistsByUser($this->cookies, $this->userId, $startedAt)
            );

            // Step 3: soft delete comments
            $res = $this->musicClient->softDeleteCommentsByUser($this->cookies, $this->userId);
            if (!$res->successful()) {
                return SagaResult::failure(
                    'Failed to soft delete comments',
                    $this->steps,
                    $this->compensate()
                );
            }
            $this->steps[] = 'soft_delete_comments';
            $this->onRollback(
                'restore_comments',
                fn() => $this->musicClient->restoreDeletedCommentsByUser($this->cookies, $this->userId, $startedAt)
            );

            // hard-deletes; no compensation

            // Step 4: hard delete comments
            $res = $this->musicClient->hardDeleteCommentsByUser($this->cookies, $this->userId);
            if (!$res->successful()) {
                return SagaResult::failure(
                    'Failed to hard delete comments: ' . $res['message'],
                    $this->steps
                );
            }
            $this->steps[] = 'hard_delete_comments';

            // Step 5: hard delete playlists
            $res = $this->musicClient->hardDeletePlaylistsByUser($this->cookies, $this->userId);
            if (!$res->successful()) {
                return SagaResult::failure(
                    'Failed to hard delete playlists: ' . $res['message'],
                    $this->steps
                );
            }
            $this->steps[] = 'hard_delete_playlists';

            // Step 6: hard-delete user
            $res = $this->userClient->hardDelete($this->cookies, $this->userId);
            if (!$res->successful()) {
                return SagaResult::failure(
                    'Failed to hard-delete user: ' . $res['message'],
                    $this->steps
                );
            }
            $this->steps[] = 'hard_delete_user';

            return SagaResult::success(steps: $this->steps);
        } catch (\Throwable $e) {
            return SagaResult::failure($e->getMessage(), $this->steps, $this->compensate());
        }
    }
}
