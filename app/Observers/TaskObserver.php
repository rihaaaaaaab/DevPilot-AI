<?php

namespace App\Observers;

use App\Models\Task;

class TaskObserver
{
    public function created(Task $task): void
    {
        $task->project->recalculateProgress();
    }

    public function updated(Task $task): void
    {
        if ($task->wasChanged('status')) {
            $task->project->recalculateProgress();
        }
    }

    public function deleted(Task $task): void
    {
        $task->project->recalculateProgress();
    }
}
