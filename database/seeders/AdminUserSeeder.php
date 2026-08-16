<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Spatie\Permission\PermissionRegistrar;

class AdminUserSeeder extends Seeder
{
    /**
     * Assigne le rôle administrateur au premier utilisateur existant.
     *
     * En développement, le premier utilisateur est créé via WorkOS lors
     * du premier login. Ce seeder est idempotent : il ne re-crée pas
     * l'utilisateur, il s'assure juste qu'il a le bon rôle.
     *
     * Pour forcer un email précis, définir ADMIN_EMAIL dans .env.
     */
    public function run(): void
    {
        app()[PermissionRegistrar::class]->forgetCachedPermissions();

        $adminEmail = config('app.admin_email', env('ADMIN_EMAIL'));

        // Chercher par email si défini, sinon prendre le premier user
        $user = $adminEmail
            ? User::where('email', $adminEmail)->first()
            : User::orderBy('id')->first();

        if (! $user) {
            $this->command->warn(
                '  ⚠  Aucun utilisateur trouvé. Connectez-vous via WorkOS puis relancez : ' .
                'php artisan db:seed --class=AdminUserSeeder'
            );
            return;
        }

        // Idempotent : assignRole ne duplique pas si déjà présent
        $user->assignRole('administrateur');

        $this->command->info(
            "  ✓ [{$user->email}] → rôle administrateur assigné."
        );

        app()[PermissionRegistrar::class]->forgetCachedPermissions();
    }
}
