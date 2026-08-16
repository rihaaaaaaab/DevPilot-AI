<?php

use App\Models\AiGeneration;
use App\Models\Project;
use App\Models\User;
use Database\Seeders\RolesAndPermissionsSeeder;
use Illuminate\Support\Facades\Http;

beforeEach(function () {
    $this->seed(RolesAndPermissionsSeeder::class);
    // Fixe l'URL Ollama indépendamment du .env local pour que Http::fake() matche à coup sûr.
    config(['services.ollama.url' => 'http://127.0.0.1:11434']);
});

test('un chef de projet peut générer un cahier des charges via Ollama', function () {
    $user = User::factory()->create();
    $user->assignRole('chef_projet');
    $project = Project::factory()->create();

    Http::fake([
        '127.0.0.1:11434/*' => Http::response([
            'message' => ['role' => 'assistant', 'content' => "# Cahier des charges\n\nContenu généré."],
        ], 200),
    ]);

    $response = $this->actingAs($user)->post('/ai-generations', [
        'project_id' => $project->id,
        'type' => 'cahier_des_charges',
        'input_prompt' => 'Une application de gestion de projets pour agences web.',
    ]);

    $response->assertRedirect(route('projects.ai.index', $project));

    $this->assertDatabaseHas('ai_generations', [
        'project_id' => $project->id,
        'user_id' => $user->id,
        'type' => 'cahier_des_charges',
        'output_content' => "# Cahier des charges\n\nContenu généré.",
    ]);

    Http::assertSent(function ($request) {
        return str_contains($request->url(), '127.0.0.1:11434')
            && $request['messages'][1]['content'] === 'Une application de gestion de projets pour agences web.';
    });
});

test('une génération de type liste parse correctement le JSON retourné par Ollama', function () {
    $user = User::factory()->create();
    $user->assignRole('chef_projet');
    $project = Project::factory()->create();

    Http::fake([
        '127.0.0.1:11434/*' => Http::response([
            'message' => [
                'role' => 'assistant',
                'content' => "```json\n[{\"nom\": \"Authentification\", \"description\": \"Connexion et inscription.\"}]\n```",
            ],
        ], 200),
    ]);

    $response = $this->actingAs($user)->post('/ai-generations', [
        'project_id' => $project->id,
        'type' => 'fonctionnalites',
        'input_prompt' => 'Une application de gestion de projets pour agences web.',
    ]);

    $response->assertRedirect(route('projects.ai.index', $project));

    $generation = AiGeneration::where('project_id', $project->id)->first();
    expect($generation)->not->toBeNull();
    expect(json_decode($generation->output_content, true))->toBe([
        ['nom' => 'Authentification', 'description' => 'Connexion et inscription.'],
    ]);
});

test('une erreur Ollama (modèle absent) n\'enregistre aucune génération', function () {
    $user = User::factory()->create();
    $user->assignRole('chef_projet');
    $project = Project::factory()->create();

    Http::fake([
        '127.0.0.1:11434/*' => Http::response([
            'error' => 'model "llama3.2" not found, try pulling it first',
        ], 404),
    ]);

    $response = $this->actingAs($user)->post('/ai-generations', [
        'project_id' => $project->id,
        'type' => 'cahier_des_charges',
        'input_prompt' => 'Une application de gestion de projets pour agences web.',
    ]);

    $response->assertSessionHasErrors('input_prompt');
    $this->assertDatabaseCount('ai_generations', 0);
});

test('la page IA d\'un projet affiche l\'historique des générations', function () {
    $user = User::factory()->create();
    $user->assignRole('chef_projet');
    $project = Project::factory()->create();
    AiGeneration::factory()->for($project)->for($user)->create();

    $response = $this->actingAs($user)->get("/projects/{$project->id}/ai");

    $response->assertOk();
    $response->assertInertia(fn ($page) => $page
        ->component('projects/ai')
        ->has('generations', 1)
        ->where('can.generate', true)
    );
});

test('l\'auteur d\'une génération peut modifier son résultat', function () {
    $user = User::factory()->create();
    $user->assignRole('chef_projet');
    $project = Project::factory()->create();
    $generation = AiGeneration::factory()->for($project)->for($user)->create([
        'output_content' => 'Ancien contenu.',
    ]);

    $response = $this->actingAs($user)->patch("/ai-generations/{$generation->id}", [
        'output_content' => 'Nouveau contenu corrigé.',
    ]);

    $response->assertRedirect();
    $this->assertDatabaseHas('ai_generations', [
        'id' => $generation->id,
        'output_content' => 'Nouveau contenu corrigé.',
    ]);
});

test('un autre utilisateur ne peut pas modifier la génération d\'un tiers', function () {
    $author = User::factory()->create();
    $author->assignRole('chef_projet');
    $otherUser = User::factory()->create();
    $otherUser->assignRole('chef_projet');
    $project = Project::factory()->create();
    $generation = AiGeneration::factory()->for($project)->for($author)->create([
        'output_content' => 'Contenu original.',
    ]);

    $response = $this->actingAs($otherUser)->patch("/ai-generations/{$generation->id}", [
        'output_content' => 'Tentative de modification.',
    ]);

    $response->assertForbidden();
    $this->assertDatabaseHas('ai_generations', [
        'id' => $generation->id,
        'output_content' => 'Contenu original.',
    ]);
});

test('générer des tâches sans User Stories préalables renvoie une erreur claire', function () {
    $user = User::factory()->create();
    $user->assignRole('chef_projet');
    $project = Project::factory()->create();

    $response = $this->actingAs($user)->post('/ai-generations', [
        'project_id' => $project->id,
        'type' => 'taches',
    ]);

    $response->assertSessionHasErrors('input_prompt');
    $this->assertDatabaseCount('ai_generations', 0);
});

test('générer des tâches utilise automatiquement les User Stories déjà générées', function () {
    $user = User::factory()->create();
    $user->assignRole('chef_projet');
    $project = Project::factory()->create();

    AiGeneration::factory()->for($project)->for($user)->create([
        'type' => 'user_stories',
        'output_content' => json_encode([
            ['role' => 'client', 'action' => 'passer commande', 'benefice' => 'recevoir mes produits'],
        ]),
    ]);

    Http::fake([
        '127.0.0.1:11434/*' => Http::response([
            'message' => [
                'role' => 'assistant',
                'content' => '[{"titre": "Créer le formulaire de commande", "description": "Permettre au client de passer commande.", "estimation_heures": 8}]',
            ],
        ], 200),
    ]);

    $response = $this->actingAs($user)->post('/ai-generations', [
        'project_id' => $project->id,
        'type' => 'taches',
    ]);

    $response->assertRedirect(route('projects.ai.index', $project));

    $tache = AiGeneration::where('project_id', $project->id)->where('type', 'taches')->first();
    expect($tache)->not->toBeNull();
    expect(json_decode($tache->input_prompt, true))->toBe([
        ['role' => 'client', 'action' => 'passer commande', 'benefice' => 'recevoir mes produits'],
    ]);

    Http::assertSent(function ($request) {
        return str_contains($request['messages'][1]['content'], 'passer commande');
    });
});

test('un utilisateur sans la permission ai.generate ne peut pas lancer de génération', function () {
    $user = User::factory()->create();
    $user->assignRole('client');
    $project = Project::factory()->create();

    $response = $this->actingAs($user)->post('/ai-generations', [
        'project_id' => $project->id,
        'type' => 'cahier_des_charges',
        'input_prompt' => 'Une application de gestion de projets pour agences web.',
    ]);

    $response->assertForbidden();
    $this->assertDatabaseCount('ai_generations', 0);
});
