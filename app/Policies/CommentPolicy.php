<?php

namespace App\Policies;

use App\Models\Comment;
use App\Models\User;

class CommentPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->hasPermissionTo('comments.view');
    }

    public function view(User $user, Comment $comment): bool
    {
        return $user->hasPermissionTo('comments.view');
    }

    /**
     * Créer un commentaire.
     * dev / designer / chef_projet : sur les projets dont ils sont membres.
     * La vérification de membership projet se fait dans le controller
     * (on passe le project_id à la création).
     */
    public function create(User $user): bool
    {
        return $user->hasPermissionTo('comments.create');
    }

    /**
     * Modifier un commentaire.
     * Tout rôle ayant la permission ne peut modifier que ses propres commentaires.
     */
    public function update(User $user, Comment $comment): bool
    {
        if (! $user->hasPermissionTo('comments.edit')) {
            return false;
        }

        return $comment->user_id === $user->id;
    }

    /**
     * Supprimer un commentaire.
     * - chef_projet : tous les commentaires de ses projets
     * - dev / designer : uniquement les leurs
     */
    public function delete(User $user, Comment $comment): bool
    {
        if (! $user->hasPermissionTo('comments.delete')) {
            return false;
        }

        if ($user->hasRole('chef_projet')) {
            return true;
        }

        return $comment->user_id === $user->id;
    }
}
