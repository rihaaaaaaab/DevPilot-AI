<?php

use App\Models\Client;
use App\Models\User;
use Database\Seeders\RolesAndPermissionsSeeder;

beforeEach(function () {
    $this->seed(RolesAndPermissionsSeeder::class);
});

test('un chef de projet peut accéder à la page de création de client', function () {
    $user = User::factory()->create();
    $user->assignRole('chef_projet');

    $response = $this->actingAs($user)->get('/clients/create');

    $response->assertOk();
    $response->assertInertia(fn ($page) => $page->component('clients/create'));
});

test('un chef de projet peut accéder à la page de modification de client', function () {
    $user = User::factory()->create();
    $user->assignRole('chef_projet');
    $client = Client::factory()->create();

    $response = $this->actingAs($user)->get("/clients/{$client->id}/edit");

    $response->assertOk();
    $response->assertInertia(fn ($page) => $page
        ->component('clients/edit')
        ->where('client.id', $client->id)
    );
});

test('un client (rôle) ne peut pas accéder à la création de client', function () {
    $user = User::factory()->create();
    $user->assignRole('client');

    $response = $this->actingAs($user)->get('/clients/create');

    $response->assertForbidden();
});
