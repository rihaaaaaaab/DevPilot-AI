<?php

use App\Models\Document;
use App\Models\Project;
use App\Models\User;
use Database\Seeders\RolesAndPermissionsSeeder;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

beforeEach(function () {
    $this->seed(RolesAndPermissionsSeeder::class);
});

test('un chef de projet peut uploader un document', function () {
    Storage::fake('local');

    $user = User::factory()->create();
    $user->assignRole('chef_projet');
    $project = Project::factory()->create();

    $response = $this->actingAs($user)->post("/projects/{$project->id}/documents", [
        'project_id' => $project->id,
        'name' => 'Cahier des charges v1',
        'type' => 'cahier_des_charges',
        'file' => UploadedFile::fake()->create('document.pdf', 100, 'application/pdf'),
    ]);

    $response->assertRedirect();

    $this->assertDatabaseHas('documents', [
        'project_id' => $project->id,
        'uploaded_by' => $user->id,
        'name' => 'Cahier des charges v1',
        'type' => 'cahier_des_charges',
    ]);

    $document = Document::where('project_id', $project->id)->first();
    Storage::disk('local')->assertExists($document->file_path);
});

test('la page index des documents affiche les documents du projet', function () {
    $user = User::factory()->create();
    $user->assignRole('chef_projet');
    $project = Project::factory()->create();
    Document::factory()->for($project)->create();

    $response = $this->actingAs($user)->get("/projects/{$project->id}/documents");

    $response->assertOk();
    $response->assertInertia(fn ($page) => $page
        ->component('documents/index')
        ->has('documents.data', 1)
        ->where('can.upload', true)
    );
});

test('la page show d\'un document affiche ses détails', function () {
    $user = User::factory()->create();
    $user->assignRole('chef_projet');
    $document = Document::factory()->create();

    $response = $this->actingAs($user)->get("/projects/{$document->project_id}/documents/{$document->id}");

    $response->assertOk();
    $response->assertInertia(fn ($page) => $page
        ->component('documents/show')
        ->where('document.id', $document->id)
    );
});

test('un chef de projet peut supprimer un document et le fichier physique associé', function () {
    Storage::fake('local');

    $user = User::factory()->create();
    $user->assignRole('chef_projet');
    $project = Project::factory()->create();
    $filePath = "documents/{$project->id}/fake.pdf";
    Storage::disk('local')->put($filePath, 'contenu-fictif');
    $document = Document::factory()->for($project)->create(['file_path' => $filePath]);

    $response = $this->actingAs($user)->delete("/projects/{$project->id}/documents/{$document->id}");

    $response->assertRedirect(route('projects.documents.index', $project));
    $this->assertDatabaseMissing('documents', ['id' => $document->id]);
    Storage::disk('local')->assertMissing($filePath);
});

test('un utilisateur sans la permission documents.upload ne peut pas uploader', function () {
    $user = User::factory()->create();
    $user->assignRole('client');
    $project = Project::factory()->create();

    $response = $this->actingAs($user)->post("/projects/{$project->id}/documents", [
        'project_id' => $project->id,
        'name' => 'Document interdit',
        'type' => 'autre',
        'file' => UploadedFile::fake()->create('document.pdf', 10, 'application/pdf'),
    ]);

    $response->assertForbidden();
    $this->assertDatabaseCount('documents', 0);
});
