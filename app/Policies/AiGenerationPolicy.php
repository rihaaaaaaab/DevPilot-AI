<?php

namespace App\Policies;

use App\Models\AiGeneration;
use App\Models\User;

class AiGenerationPolicy
{
    /** Lister les générations IA d'un projet. */
    public function viewAny(User $user): bool
    {
        return $user->hasPermissionTo('ai.generate');
    }

    /** Voir le détail d'une génération. */
    public function view(User $user, AiGeneration $aiGeneration): bool
    {
        return $user->hasPermissionTo('ai.generate');
    }

    /** Lancer une génération IA. */
    public function create(User $user): bool
    {
        return $user->hasPermissionTo('ai.generate');
    }

    /**
     * Modifier le résultat d'une génération.
     * Seul son auteur (ou l'admin via Gate::before) peut la modifier.
     */
    public function update(User $user, AiGeneration $aiGeneration): bool
    {
        if (! $user->hasPermissionTo('ai.generate')) {
            return false;
        }

        return $aiGeneration->user_id === $user->id;
    }

    /**
     * Supprimer une génération.
     * Seul son auteur (ou l'admin via Gate::before) peut la supprimer.
     */
    public function delete(User $user, AiGeneration $aiGeneration): bool
    {
        if (! $user->hasPermissionTo('ai.generate')) {
            return false;
        }

        return $aiGeneration->user_id === $user->id;
    }
}
