<?php

namespace App\Policies;

use App\Models\Task;
use App\Models\User;

class TaskPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->hasPermissionTo('tasks.view');
    }

    /**
     * Voir une tâche.
     * client / dev / designer : uniquement les tâches des projets dont ils sont membres.
     */
    public function view(User $user, Task $task): bool
    {
        if (! $user->hasPermissionTo('tasks.view')) {
            return false;
        }

        if ($user->hasRole(['client', 'developpeur', 'designer'])) {
            return $task->project->users()->where('users.id', $user->id)->exists();
        }

        return true;
    }

    /** chef_projet uniquement. */
    public function create(User $user): bool
    {
        return $user->hasPermissionTo('tasks.create');
    }

    /**
     * Modifier une tâche.
     * - chef_projet : toutes les tâches
     * - dev / designer : uniquement les tâches qui leur sont assignées (assigned_to)
     * - client : jamais
     */
    public function update(User $user, Task $task): bool
    {
        if (! $user->hasPermissionTo('tasks.edit')) {
            return false;
        }

        if ($user->hasRole(['developpeur', 'designer'])) {
            return $task->assigned_to === $user->id;
        }

        return true;
    }

    /** chef_projet uniquement. */
    public function delete(User $user, Task $task): bool
    {
        return $user->hasPermissionTo('tasks.delete');
    }
}
