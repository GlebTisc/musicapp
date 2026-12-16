<?php

namespace App\Services\Sagas;

use Illuminate\Support\Facades\Log;
use Throwable;

abstract class Saga
{
    protected array $steps = [];

    protected array $compensations = [];

    abstract public function execute(): SagaResult;

    protected function onRollback(string $step, callable $fn): void
    {
        $this->compensations[$step] = $fn;
    }


    public function compensate(): array
    {
        $results = [];

        foreach (array_reverse($this->compensations, true) as $step => $fn) {
            try {
                $fn();
                $results[$step] = 'compensated';
            } catch (Throwable $e) {
                Log::error("SAGA compensation failed: $step", [
                    'saga' => static::class,
                    'error' => $e->getMessage()
                ]);
                $results[$step] = 'failed';
            }
        }

        return $results;
    }
}
