<?php

use App\Models\Meeting;
use App\Models\Project;
use App\Models\User;
use Database\Seeders\RolesAndPermissionsSeeder;

beforeEach(function () {
    $this->seed(RolesAndPermissionsSeeder::class);
});

test('un chef de projet peut créer une réunion', function () {
    $user = User::factory()->create();
    $user->assignRole('chef_projet');
    $project = Project::factory()->create();

    $response = $this->actingAs($user)->post("/projects/{$project->id}/meetings", [
        'project_id' => $project->id,
        'subject' => 'Kickoff du projet',
        'meeting_date' => now()->addDay()->format('Y-m-d H:i:s'),
        'notes' => 'Notes de la réunion.',
        'decisions' => 'Décision prise.',
    ]);

    $response->assertRedirect(route('projects.meetings.index', $project));

    $this->assertDatabaseHas('meetings', [
        'project_id' => $project->id,
        'created_by' => $user->id,
        'subject' => 'Kickoff du projet',
    ]);
});

test('la page index des réunions affiche les réunions du projet', function () {
    $user = User::factory()->create();
    $user->assignRole('chef_projet');
    $project = Project::factory()->create();
    Meeting::factory()->for($project)->create();

    $response = $this->actingAs($user)->get("/projects/{$project->id}/meetings");

    $response->assertOk();
    $response->assertInertia(fn ($page) => $page
        ->component('meetings/index')
        ->has('meetings.data', 1)
        ->where('can.create', true)
    );
});

test('la page de création d\'une réunion s\'affiche', function () {
    $user = User::factory()->create();
    $user->assignRole('chef_projet');
    $project = Project::factory()->create();

    $response = $this->actingAs($user)->get("/projects/{$project->id}/meetings/create");

    $response->assertOk();
    $response->assertInertia(fn ($page) => $page->component('meetings/create'));
});

test('la page show d\'une réunion affiche ses détails', function () {
    $user = User::factory()->create();
    $user->assignRole('chef_projet');
    $meeting = Meeting::factory()->create();

    $response = $this->actingAs($user)->get("/projects/{$meeting->project_id}/meetings/{$meeting->id}");

    $response->assertOk();
    $response->assertInertia(fn ($page) => $page
        ->component('meetings/show')
        ->where('meeting.id', $meeting->id)
    );
});

test('le créateur d\'une réunion peut la modifier', function () {
    $user = User::factory()->create();
    $user->assignRole('chef_projet');
    $meeting = Meeting::factory()->create(['created_by' => $user->id, 'subject' => 'Ancien sujet']);

    $response = $this->actingAs($user)->patch("/projects/{$meeting->project_id}/meetings/{$meeting->id}", [
        'subject' => 'Nouveau sujet',
    ]);

    $response->assertRedirect(route('projects.meetings.show', [$meeting->project_id, $meeting]));
    $this->assertDatabaseHas('meetings', ['id' => $meeting->id, 'subject' => 'Nouveau sujet']);
});

test('la page d\'édition d\'une réunion s\'affiche', function () {
    $user = User::factory()->create();
    $user->assignRole('chef_projet');
    $meeting = Meeting::factory()->create(['created_by' => $user->id]);

    $response = $this->actingAs($user)->get("/projects/{$meeting->project_id}/meetings/{$meeting->id}/edit");

    $response->assertOk();
    $response->assertInertia(fn ($page) => $page
        ->component('meetings/edit')
        ->where('meeting.id', $meeting->id)
    );
});

test('un chef de projet peut supprimer une réunion', function () {
    $user = User::factory()->create();
    $user->assignRole('chef_projet');
    $meeting = Meeting::factory()->create();

    $response = $this->actingAs($user)->delete("/projects/{$meeting->project_id}/meetings/{$meeting->id}");

    $response->assertRedirect(route('projects.meetings.index', $meeting->project_id));
    $this->assertDatabaseMissing('meetings', ['id' => $meeting->id]);
});

test('un utilisateur sans la permission meetings.create ne peut pas créer de réunion', function () {
    $user = User::factory()->create();
    $user->assignRole('client');
    $project = Project::factory()->create();

    $response = $this->actingAs($user)->post("/projects/{$project->id}/meetings", [
        'project_id' => $project->id,
        'subject' => 'Réunion interdite',
        'meeting_date' => now()->addDay()->format('Y-m-d H:i:s'),
    ]);

    $response->assertForbidden();
    $this->assertDatabaseCount('meetings', 0);
});
