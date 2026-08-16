<?php

namespace App\Http\Controllers;

use App\Http\Requests\Task\StoreTaskRequest;
use App\Http\Requests\Task\UpdateTaskRequest;
use App\Http\Resources\TaskResource;
use App\Http\Resources\UserResource;
use App\Models\Project;
use App\Models\Task;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class TaskController extends Controller
{
    public function index(): Response
    {
        $this->authorize('viewAny', Task::class);

        $user  = request()->user();
        $query = Task::with(['project', 'assignee'])->withCount('comments')->latest();

        // dev / designer / client : limités aux projets dont ils sont membres
        if ($user->hasRole(['developpeur', 'designer', 'client'])) {
            $query->whereHas('project.users', fn ($q) => $q->where('users.id', $user->id));
        }

        $tasks = $query->paginate(25)->withQueryString();

        return Inertia::render('tasks/index', [
            'tasks' => TaskResource::collection($tasks),
            'can'   => ['create' => $user->can('create', Task::class)],
        ]);
    }

    public function show(Task $task): Response
    {
        $this->authorize('view', $task);

        $task->load(['project', 'assignee', 'comments.user']);

        return Inertia::render('tasks/show', [
            'task' => new TaskResource($task),
            'can'  => [
                'update'         => request()->user()->can('update', $task),
                'delete'         => request()->user()->can('delete', $task),
                'create_comment' => request()->user()->can('create', \App\Models\Comment::class),
            ],
        ]);
    }

    public function create(): Response
    {
        $this->authorize('create', Task::class);

        $user = request()->user();

        // Les projets disponibles selon le rôle
        $projectsQuery = Project::orderBy('name');
        if ($user->hasRole(['developpeur', 'designer'])) {
            $projectsQuery->whereHas('users', fn ($q) => $q->where('users.id', $user->id));
        }

        return Inertia::render('tasks/create', [
            'projects' => $projectsQuery->get(['id', 'name']),
            'members'  => UserResource::collection(
                User::whereHas('roles', fn ($q) => $q->whereNotIn('name', ['client']))->get()
            ),
        ]);
    }

    public function store(StoreTaskRequest $request): RedirectResponse
    {
        $task = Task::create($request->validated());

        return to_route('tasks.show', $task)
            ->with('toast', ['type' => 'success', 'message' => 'Tâche créée avec succès.']);
    }

    public function edit(Task $task): Response
    {
        $this->authorize('update', $task);

        $task->load(['project', 'assignee']);

        return Inertia::render('tasks/edit', [
            'task'     => new TaskResource($task),
            'projects' => Project::orderBy('name')->get(['id', 'name']),
            'members'  => UserResource::collection(
                User::whereHas('roles', fn ($q) => $q->whereNotIn('name', ['client']))->get()
            ),
        ]);
    }

    public function update(UpdateTaskRequest $request, Task $task): RedirectResponse
    {
        $task->update($request->validated());

        return to_route('tasks.show', $task)
            ->with('toast', ['type' => 'success', 'message' => 'Tâche mise à jour avec succès.']);
    }

    public function destroy(Task $task): RedirectResponse
    {
        $this->authorize('delete', $task);

        $projectId = $task->project_id;
        $task->delete();

        return to_route('projects.show', $projectId)
            ->with('toast', ['type' => 'success', 'message' => 'Tâche supprimée.']);
    }
}
