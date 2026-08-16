<?php

namespace App\Policies;

use App\Models\Client;
use App\Models\User;

class ClientPolicy
{
    /** Lister / voir la liste des clients. */
    public function viewAny(User $user): bool
    {
        return $user->hasPermissionTo('clients.view');
    }

    /** Voir le détail d'un client. */
    public function view(User $user, Client $client): bool
    {
        return $user->hasPermissionTo('clients.view');
    }

    /** Créer un client. */
    public function create(User $user): bool
    {
        return $user->hasPermissionTo('clients.create');
    }

    /** Modifier un client. */
    public function update(User $user, Client $client): bool
    {
        return $user->hasPermissionTo('clients.edit');
    }

    /** Supprimer un client. */
    public function delete(User $user, Client $client): bool
    {
        return $user->hasPermissionTo('clients.delete');
    }
}
