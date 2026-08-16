<?php

use App\Http\Controllers\ActivityController;
use App\Http\Controllers\AiGenerationController;
use App\Http\Controllers\ClientController;
use App\Http\Controllers\CommentController;
use App\Http\Controllers\DocumentController;
use App\Http\Controllers\MeetingController;
use App\Http\Controllers\ProjectController;
use App\Http\Controllers\ProjectTasksController;
use App\Http\Controllers\TaskController;
use Illuminate\Support\Facades\Route;

// ── Clients ───────────────────────────────────────────────────────────────────
Route::resource('clients', ClientController::class);

// ── Projets ───────────────────────────────────────────────────────────────────
Route::resource('projects', ProjectController::class);

// ── Sous-ressources imbriquées dans un projet ─────────────────────────────────
Route::prefix('projects/{project}')->name('projects.')->group(function () {

    // Kanban  →  GET  /projects/{project}/tasks
    //            PATCH /projects/{project}/tasks/{task}/status
    Route::get('tasks', [ProjectTasksController::class, 'index'])
        ->name('tasks.index');
    Route::patch('tasks/{task}/status', [ProjectTasksController::class, 'updateStatus'])
        ->name('tasks.update-status');

    // IA  →  GET  /projects/{project}/ai
    //         POST /ai-generations (création — route plate pour Inertia useForm)
    Route::get('ai', [AiGenerationController::class, 'index'])
        ->name('ai.index');

    // Documents  →  /projects/{project}/documents/...
    Route::resource('documents', DocumentController::class)
        ->only(['index', 'show', 'store', 'destroy'])
        ->names([
            'index'   => 'documents.index',
            'show'    => 'documents.show',
            'store'   => 'documents.store',
            'destroy' => 'documents.destroy',
        ]);

    // Réunions  →  /projects/{project}/meetings/...
    Route::resource('meetings', MeetingController::class)
        ->names([
            'index'   => 'meetings.index',
            'create'  => 'meetings.create',
            'store'   => 'meetings.store',
            'show'    => 'meetings.show',
            'edit'    => 'meetings.edit',
            'update'  => 'meetings.update',
            'destroy' => 'meetings.destroy',
        ]);
});

// ── Générations IA (route plate pour le POST depuis Inertia useForm) ──────────
Route::post('ai-generations', [AiGenerationController::class, 'store'])
    ->name('ai-generations.store');
Route::patch('ai-generations/{aiGeneration}', [AiGenerationController::class, 'update'])
    ->name('ai-generations.update');
Route::delete('ai-generations/{aiGeneration}', [AiGenerationController::class, 'destroy'])
    ->name('ai-generations.destroy');

// ── Historique des activités ────────────────────────────────────────────────
Route::get('activities', [ActivityController::class, 'index'])
    ->name('activities.index');

// ── Tâches ────────────────────────────────────────────────────────────────────
Route::resource('tasks', TaskController::class);

// ── Commentaires (sous-ressource d'une tâche) ─────────────────────────────────
Route::prefix('tasks/{task}')->name('tasks.')->group(function () {
    Route::post('comments', [CommentController::class, 'store'])
        ->name('comments.store');
    Route::patch('comments/{comment}', [CommentController::class, 'update'])
        ->name('comments.update');
    Route::delete('comments/{comment}', [CommentController::class, 'destroy'])
        ->name('comments.destroy');
});
