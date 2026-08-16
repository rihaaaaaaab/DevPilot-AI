<?php

use App\Models\Client;
use App\Models\Project;
use App\Models\User;
use Database\Seeders\RolesAndPermissionsSeeder;

beforeEach(function () {
    $this->seed(RolesAndPermissionsSeeder::class);
});

test('la création d\'un client est journalisée avec le bon causer', function () {
    $user = User::factory()->create();
    $user->assignRole('chef_projet');

    $this->actingAs($user);
    $client = Client::factory()->create(['company_name' => 'Acme Corp']);

    $this->assertDatabaseHas('activity_log', [
        'subject_type' => Client::class,
        'subject_id' => $client->id,
        'causer_type' => User::class,
        'causer_id' => $user->id,
        'event' => 'created',
    ]);
});

test('la modification et la suppression d\'un projet sont journalisées', function () {
    $user = User::factory()->create();
    $user->assignRole('chef_projet');
    $this->actingAs($user);

    $project = Project::factory()->create(['name' => 'Site vitrine']);
    $project->update(['name' => 'Site vitrine v2']);
    $projectId = $project->id;
    $project->delete();

    $this->assertDatabaseHas('activity_log', [
        'subject_type' => Project::class,
        'subject_id' => $projectId,
        'event' => 'updated',
    ]);
    $this->assertDatabaseHas('activity_log', [
        'subject_type' => Project::class,
        'subject_id' => $projectId,
        'event' => 'deleted',
    ]);
});

test('chef de projet et administrateur peuvent consulter l\'historique des activités', function () {
    $chefProjet = User::factory()->create();
    $chefProjet->assignRole('chef_projet');
    $admin = User::factory()->create();
    $admin->assignRole('administrateur');

    Client::factory()->create();

    $this->actingAs($chefProjet)
        ->get('/activities')
        ->assertOk()
        ->assertInertia(fn ($page) => $page->component('activities/index')->has('activities'));

    $this->actingAs($admin)
        ->get('/activities')
        ->assertOk();
});

test('les autres rôles ne peuvent pas consulter l\'historique des activités', function () {
    $developpeur = User::factory()->create();
    $developpeur->assignRole('developpeur');

    $this->actingAs($developpeur)
        ->get('/activities')
        ->assertForbidden();
});

test('le dashboard affiche l\'activité récente construite à partir du journal d\'audit', function () {
    $user = User::factory()->create();
    $user->assignRole('chef_projet');
    $this->actingAs($user);

    Client::factory()->create(['company_name' => 'Beta SAS']);

    $response = $this->get('/dashboard');

    $response->assertOk();
    $response->assertInertia(fn ($page) => $page
        ->component('dashboard')
        ->has('recent_activity')
        ->where('recent_activity.0.type', 'client')
        ->where('recent_activity.0.label', 'Beta SAS')
    );
});
