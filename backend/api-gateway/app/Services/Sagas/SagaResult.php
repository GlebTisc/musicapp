<?php

namespace App\Services\Sagas;

use Illuminate\Support\Facades\Log;

class SagaResult
{
    public function __construct(
        public readonly bool $success,
        public readonly mixed $data = null,
        public readonly ?string $error = null,
        public readonly array $steps = [],
        public readonly array $compensations = []
    ) {}


    public static function success(mixed $data = null, array $steps = []): self
    {
        return new self(true, $data, null, $steps, []);
    }


    public static function failure(?string $error = null, array $steps = [], array $compensations = []): self
    {
        Log::error($error, $steps);
        return new self(false, null, $error, $steps, $compensations);
    }
}
