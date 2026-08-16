<?php

use App\Models\Client;
use App\Models\Project;
use App\Models\User;
use Database\Seeders\RolesAndPermissionsSeeder;

beforeEach(function () {
    $this->seed(RolesAndPermissionsSeeder::class);
});

test('la page de création de projet expose des listes plates de clients et membres', function () {
    $user = User::factory()->create();
    $user->assignRole('chef_projet');
    Client::factory()->create(['company_name' => 'Acme']);

    $response = $this->actingAs($user)->get('/projects/create');

    $response->assertOk();
    $response->assertInertia(fn ($page) => $page
        ->component('projects/create')
        ->has('clients', 1)
        ->where('clients.0.company_name', 'Acme')
        ->has('members')
    );
});

test('la page d\'édition de projet expose un projet à plat (sans enveloppe data)', function () {
    $user = User::factory()->create();
    $user->assignRole('chef_projet');
    $project = Project::factory()->create(['name' => 'Refonte site vitrine']);

    $response = $this->actingAs($user)->get("/projects/{$project->id}/edit");

    $response->assertOk();
    $response->assertInertia(fn ($page) => $page
        ->component('projects/edit')
        ->where('project.name', 'Refonte site vitrine')
        ->has('clients')
        ->has('members')
    );
});
