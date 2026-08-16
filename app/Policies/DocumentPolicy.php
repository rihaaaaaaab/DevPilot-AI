<?php

namespace App\Policies;

use App\Models\Document;
use App\Models\User;

class DocumentPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->hasPermissionTo('documents.view');
    }

    /**
     * Voir un document.
     * - client / dev / designer : uniquement les documents des projets dont ils sont membres
     */
    public function view(User $user, Document $document): bool
    {
        if (! $user->hasPermissionTo('documents.view')) {
            return false;
        }

        if ($user->hasRole(['client', 'developpeur', 'designer'])) {
            return $document->project->users()->where('users.id', $user->id)->exists();
        }

        return true;
    }

    /**
     * Uploader un document.
     * dev / designer / chef_projet sur les projets dont ils sont membres.
     * Vérification du membership projet dans le controller.
     */
    public function create(User $user): bool
    {
        return $user->hasPermissionTo('documents.upload');
    }

    /**
     * Supprimer un document.
     * - chef_projet : tous les documents de ses projets
     * - dev / designer : uniquement leurs propres uploads
     * - client : jamais
     */
    public function delete(User $user, Document $document): bool
    {
        if (! $user->hasPermissionTo('documents.delete')) {
            return false;
        }

        if ($user->hasRole('chef_projet')) {
            return true;
        }

        return $document->uploaded_by === $user->id;
    }
}
