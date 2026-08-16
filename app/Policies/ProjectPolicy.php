<?php

namespace App\Policies;

use App\Models\Project;
use App\Models\User;

class ProjectPolicy
{
    /**
     * Lister les projets.
     * Le filtrage (projets dont l'user est membre) se fait dans le controller —
     * la policy autorise simplement l'accès à la fonctionnalité.
     */
    public function viewAny(User $user): bool
    {
        return $user->hasPermissionTo('projects.view');
    }

    /**
     * Voir un projet spécifique.
     * - chef_projet / dev / designer : membres du projet via project_user
     * - client : membre du projet via project_user (Option A)
     */
    public function view(User $user, Project $project): bool
    {
        if (! $user->hasPermissionTo('projects.view')) {
            return false;
        }

        // Tous les rôles non-admin sont limités aux projets dont ils sont membres
        if ($user->hasRole(['client', 'developpeur', 'designer'])) {
            return $project->users()->where('users.id', $user->id)->exists();
        }

        return true;
    }

    public function create(User $user): bool
    {
        return $user->hasPermissionTo('projects.create');
    }

    public function update(User $user, Project $project): bool
    {
        return $user->hasPermissionTo('projects.edit');
    }

    public function delete(User $user, Project $project): bool
    {
        return $user->hasPermissionTo('projects.delete');
    }
}
