<?php

namespace App\Policies;

use App\Models\Meeting;
use App\Models\User;

class MeetingPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->hasPermissionTo('meetings.view');
    }

    /**
     * Voir une réunion.
     * - client / dev / designer : uniquement les réunions des projets dont ils sont membres
     */
    public function view(User $user, Meeting $meeting): bool
    {
        if (! $user->hasPermissionTo('meetings.view')) {
            return false;
        }

        if ($user->hasRole(['client', 'developpeur', 'designer'])) {
            return $meeting->project->users()->where('users.id', $user->id)->exists();
        }

        return true;
    }

    /** chef_projet uniquement. */
    public function create(User $user): bool
    {
        return $user->hasPermissionTo('meetings.create');
    }

    /**
     * Modifier une réunion.
     * - chef_projet : toutes les réunions
     * - autres rôles avec la permission : uniquement celles qu'ils ont créées
     */
    public function update(User $user, Meeting $meeting): bool
    {
        if (! $user->hasPermissionTo('meetings.edit')) {
            return false;
        }

        if ($user->hasRole('chef_projet')) {
            return true;
        }

        return $meeting->created_by === $user->id;
    }

    public function delete(User $user, Meeting $meeting): bool
    {
        if (! $user->hasPermissionTo('meetings.delete')) {
            return false;
        }

        if ($user->hasRole('chef_projet')) {
            return true;
        }

        return $meeting->created_by === $user->id;
    }
}
