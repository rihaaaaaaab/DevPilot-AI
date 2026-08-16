<?php

namespace App\Http\Controllers;

use App\Http\Resources\TaskResource;
use App\Models\Project;
use App\Models\Task;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class ProjectTasksController extends Controller
{
    /**
     * Vue kanban — toutes les tâches du projet groupées par statut.
     */
    public function index(Project $project): Response
    {
        $this->authorize('view', $project);
        $this->authorize('viewAny', Task::class);

        $tasks = $project->tasks()
            ->with(['assignee'])
            ->withCount('comments')
            ->get();

        return Inertia::render('projects/tasks', [
            'project' => $project->only('id', 'name'),
            'tasks' => TaskResource::collection($tasks),
            'can' => ['create' => request()->user()->can('create', Task::class)],
        ]);
    }

    /**
     * PATCH /projects/{project}/tasks/{task}/status
     * Met à jour le statut d'une tâche depuis le kanban (drag & drop).
     */
    public function updateStatus(Request $request, Project $project, Task $task): RedirectResponse
    {
        $this->authorize('update', $task);

        $request->validate([
            'status' => ['required', Rule::in(['todo', 'in_progress', 'in_review', 'done'])],
        ]);

        $task->update(['status' => $request->status]);

        return back();
    }
}
