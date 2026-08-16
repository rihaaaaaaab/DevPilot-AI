<?php

namespace App\Http\Controllers;

use App\Http\Requests\Project\StoreProjectRequest;
use App\Http\Requests\Project\UpdateProjectRequest;
use App\Http\Resources\ClientResource;
use App\Http\Resources\ProjectResource;
use App\Http\Resources\UserResource;
use App\Models\Client;
use App\Models\Project;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class ProjectController extends Controller
{
    public function index(): Response
    {
        $this->authorize('viewAny', Project::class);

        $user    = request()->user();
        $status   = request('status');
        $priority = request('priority');

        $query = Project::with('client')
            ->withCount(['tasks', 'tasks as open_tasks_count' => fn ($q) => $q->whereNotIn('status', ['done'])])
            ->latest();

        // dev / designer / client : limités aux projets dont ils sont membres
        if ($user->hasRole(['developpeur', 'designer', 'client'])) {
            $query->whereHas('users', fn ($q) => $q->where('users.id', $user->id));
        }

        // Filtres optionnels
        if ($status) {
            $query->where('status', $status);
        }
        if ($priority) {
            $query->where('priority', $priority);
        }

        $projects = $query->paginate(15)->withQueryString();

        return Inertia::render('projects/index', [
            'projects' => ProjectResource::collection($projects),
            'filters'  => [
                'status'   => $status,
                'priority' => $priority,
            ],
            'can' => [
                'create' => $user->can('create', Project::class),
            ],
        ]);
    }

    public function show(Project $project): Response
    {
        $this->authorize('view', $project);

        $project->load([
            'client',
            'users',
            'tasks' => fn ($q) => $q->with('assignee')->withCount('comments')->latest(),
            'documents' => fn ($q) => $q->with('uploader')->latest(),
            'meetings'  => fn ($q) => $q->with('organizer')->latest(),
        ]);

        return Inertia::render('projects/show', [
            'project' => new ProjectResource($project),
            'can' => [
                'update'          => request()->user()->can('update', $project),
                'delete'          => request()->user()->can('delete', $project),
                'create_task'     => request()->user()->can('create', \App\Models\Task::class),
                'upload_document' => request()->user()->can('create', \App\Models\Document::class),
                'create_meeting'  => request()->user()->can('create', \App\Models\Meeting::class),
                'ai_generate'     => request()->user()->can('create', \App\Models\AiGeneration::class),
            ],
        ]);
    }

    public function create(): Response
    {
        $this->authorize('create', Project::class);

        return Inertia::render('projects/create', [
            'clients' => ClientResource::collection(Client::orderBy('company_name')->get()),
            'members' => UserResource::collection(
                User::whereHas('roles', fn ($q) => $q->whereNotIn('name', ['client']))->get()
            ),
        ]);
    }

    public function store(StoreProjectRequest $request): RedirectResponse
    {
        $data    = $request->validated();
        $userIds = $data['user_ids'] ?? [];
        unset($data['user_ids']);

        $project = Project::create($data);

        if (! empty($userIds)) {
            $project->users()->sync($userIds);
        }

        return to_route('projects.show', $project)
            ->with('toast', ['type' => 'success', 'message' => 'Projet créé avec succès.']);
    }

    public function edit(Project $project): Response
    {
        $this->authorize('update', $project);

        $project->load('users')->loadCount('tasks');

        return Inertia::render('projects/edit', [
            'project' => new ProjectResource($project),
            'clients' => ClientResource::collection(Client::orderBy('company_name')->get()),
            'members' => UserResource::collection(
                User::whereHas('roles', fn ($q) => $q->whereNotIn('name', ['client']))->get()
            ),
        ]);
    }

    public function update(UpdateProjectRequest $request, Project $project): RedirectResponse
    {
        $data    = $request->validated();
        $userIds = $data['user_ids'] ?? null;
        unset($data['user_ids']);

        $project->update($data);

        if ($userIds !== null) {
            $project->users()->sync($userIds);
        }

        return to_route('projects.show', $project)
            ->with('toast', ['type' => 'success', 'message' => 'Projet mis à jour avec succès.']);
    }

    public function destroy(Project $project): RedirectResponse
    {
        $this->authorize('delete', $project);

        $project->delete();

        return to_route('projects.index')
            ->with('toast', ['type' => 'success', 'message' => 'Projet supprimé.']);
    }
}
