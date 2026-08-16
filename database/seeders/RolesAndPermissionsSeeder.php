<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Spatie\Permission\PermissionRegistrar;

class RolesAndPermissionsSeeder extends Seeder
{
    /**
     * Toutes les permissions de l'application, regroupées par ressource.
     *
     * Syntaxe : 'ressource.action'
     */
    private const PERMISSIONS = [
        // ── Dashboard ────────────────────────────────────────────────────────
        'dashboard.view',

        // ── Utilisateurs & rôles (admin uniquement) ───────────────────────
        'users.view',
        'users.create',
        'users.edit',
        'users.delete',
        'roles.manage',

        // ── Clients ──────────────────────────────────────────────────────────
        'clients.view',
        'clients.create',
        'clients.edit',
        'clients.delete',

        // ── Projets ───────────────────────────────────────────────────────────
        'projects.view',
        'projects.create',
        'projects.edit',
        'projects.delete',

        // ── Tâches ────────────────────────────────────────────────────────────
        'tasks.view',
        'tasks.create',
        'tasks.edit',
        'tasks.delete',

        // ── Commentaires ──────────────────────────────────────────────────────
        'comments.view',
        'comments.create',
        'comments.edit',
        'comments.delete',

        // ── Documents ─────────────────────────────────────────────────────────
        'documents.view',
        'documents.upload',
        'documents.delete',

        // ── Réunions ──────────────────────────────────────────────────────────
        'meetings.view',
        'meetings.create',
        'meetings.edit',
        'meetings.delete',

        // ── IA ────────────────────────────────────────────────────────────────
        'ai.generate',

        // ── Historique des activités ────────────────────────────────────────
        'activities.view',
    ];

    /**
     * Permissions assignées à chaque rôle.
     *
     * L'administrateur reçoit tout — défini via syncPermissions($allPermissions).
     */
    private const ROLE_PERMISSIONS = [

        // Chef de projet : tout sauf gestion des utilisateurs/rôles
        'chef_projet' => [
            'dashboard.view',
            'clients.view',
            'clients.create',
            'clients.edit',
            'clients.delete',
            'projects.view',
            'projects.create',
            'projects.edit',
            'projects.delete',
            'tasks.view',
            'tasks.create',
            'tasks.edit',
            'tasks.delete',
            'comments.view',
            'comments.create',
            'comments.edit',
            'comments.delete',
            'documents.view',
            'documents.upload',
            'documents.delete',
            'meetings.view',
            'meetings.create',
            'meetings.edit',
            'meetings.delete',
            'ai.generate',
            'activities.view',
        ],

        // Développeur : lecture clients/projets, tâches + commentaires + documents
        'developpeur' => [
            'dashboard.view',
            'clients.view',
            'projects.view',
            'tasks.view',
            'tasks.edit',
            'comments.view',
            'comments.create',
            'comments.edit',
            'documents.view',
            'documents.upload',
            'meetings.view',
        ],

        // Designer : mêmes droits que développeur
        'designer' => [
            'dashboard.view',
            'clients.view',
            'projects.view',
            'tasks.view',
            'tasks.edit',
            'comments.view',
            'comments.create',
            'comments.edit',
            'documents.view',
            'documents.upload',
            'meetings.view',
        ],

        // Client : lecture seule — filtrage par ownership géré dans les policies
        'client' => [
            'dashboard.view',
            'projects.view',
            'tasks.view',
            'documents.view',
            'meetings.view',
            'comments.view',
        ],
    ];

    public function run(): void
    {
        // Vider le cache Spatie avant de recréer les permissions
        app()[PermissionRegistrar::class]->forgetCachedPermissions();

        // ── 1. Créer toutes les permissions ──────────────────────────────────
        $allPermissions = collect(self::PERMISSIONS)->map(
            fn (string $name) => Permission::firstOrCreate(
                ['name' => $name, 'guard_name' => 'web'],
            )
        );

        $this->command->info('  ✓ ' . $allPermissions->count() . ' permissions créées / vérifiées.');

        // ── 2. Créer les rôles et assigner les permissions ────────────────────
        $roles = ['administrateur', 'chef_projet', 'developpeur', 'designer', 'client'];

        foreach ($roles as $roleName) {
            $role = Role::firstOrCreate(
                ['name' => $roleName, 'guard_name' => 'web'],
            );

            if ($roleName === 'administrateur') {
                // L'admin reçoit TOUTES les permissions
                $role->syncPermissions($allPermissions);
                $this->command->info("  ✓ Rôle [{$roleName}] → toutes les permissions (" . $allPermissions->count() . ')');
            } else {
                $perms = self::ROLE_PERMISSIONS[$roleName];
                $role->syncPermissions($perms);
                $this->command->info("  ✓ Rôle [{$roleName}] → " . count($perms) . ' permissions');
            }
        }

        // Vider le cache après attribution
        app()[PermissionRegistrar::class]->forgetCachedPermissions();

        $this->command->info('  ✓ Rôles et permissions seeder terminé.');
    }
}
