<?php

use App\Enums\TaskStatus;
use App\Models\Project;
use App\Models\Task;
use App\Models\User;
use Database\Seeders\RolesAndPermissionsSeeder;

beforeEach(function () {
    $this->seed(RolesAndPermissionsSeeder::class);
});

test('la progression reste inchangée tant que le projet n\'a aucune tâche', function () {
    $project = Project::factory()->create(['progress' => 42]);

    expect($project->fresh()->progress)->toBe(42);
});

test('la progression avance automatiquement quand une tâche passe à terminée', function () {
    $project = Project::factory()->create(['progress' => 0]);
    $taskOne = Task::factory()->for($project)->create();
    Task::factory()->for($project)->create();

    expect($project->fresh()->progress)->toBe(0);

    $taskOne->update(['status' => TaskStatus::Done]);

    expect($project->fresh()->progress)->toBe(50);
});

test('la progression atteint 100% quand toutes les tâches sont terminées', function () {
    $project = Project::factory()->create();
    $tasks = Task::factory()->for($project)->count(3)->create();

    $tasks->each(fn (Task $task) => $task->update(['status' => TaskStatus::Done]));

    expect($project->fresh()->progress)->toBe(100);
});

test('supprimer une tâche recalcule la progression du projet', function () {
    $project = Project::factory()->create();
    $done = Task::factory()->for($project)->done()->create();
    $todo = Task::factory()->for($project)->create();

    expect($project->fresh()->progress)->toBe(50);

    $todo->delete();

    expect($project->fresh()->progress)->toBe(100);
    expect($done->fresh())->not->toBeNull();
});

test('générer des tâches via l\'IA crée de vraies tâches et fait avancer la progression', function () {
    $user = User::factory()->create();
    $user->assignRole('chef_projet');
    $project = Project::factory()->create();

    \App\Models\AiGeneration::factory()->for($project)->for($user)->create([
        'type' => 'user_stories',
        'output_content' => json_encode([
            ['role' => 'client', 'action' => 'passer commande', 'benefice' => 'recevoir mes produits'],
        ]),
    ]);

    \Illuminate\Support\Facades\Http::fake([
        '127.0.0.1:11434/*' => \Illuminate\Support\Facades\Http::response([
            'message' => [
                'role' => 'assistant',
                'content' => json_encode([
                    ['titre' => 'Créer le formulaire de commande', 'description' => 'Formulaire de commande.', 'estimation_heures' => 8],
                    ['titre' => 'Ajouter le paiement en ligne', 'description' => 'Paiement sécurisé.', 'estimation_heures' => 12],
                ]),
            ],
        ], 200),
    ]);

    $this->actingAs($user)->post('/ai-generations', [
        'project_id' => $project->id,
        'type' => 'taches',
    ]);

    $this->assertDatabaseCount('tasks', 2);
    $this->assertDatabaseHas('tasks', [
        'project_id' => $project->id,
        'title' => 'Créer le formulaire de commande',
        'status' => 'todo',
    ]);

    expect($project->fresh()->progress)->toBe(0);

    Task::where('title', 'Créer le formulaire de commande')->first()->update(['status' => TaskStatus::Done]);

    expect($project->fresh()->progress)->toBe(50);
});
