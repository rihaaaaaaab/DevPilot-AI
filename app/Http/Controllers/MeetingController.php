<?php

namespace App\Http\Controllers;

use App\Http\Requests\Meeting\StoreMeetingRequest;
use App\Http\Requests\Meeting\UpdateMeetingRequest;
use App\Http\Resources\MeetingResource;
use App\Models\Meeting;
use App\Models\Project;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class MeetingController extends Controller
{
    public function index(Project $project): Response
    {
        $this->authorize('viewAny', Meeting::class);

        if (request()->user()->hasRole(['developpeur', 'designer', 'client'])) {
            $this->authorize('view', $project);
        }

        $meetings = $project->meetings()
            ->with('organizer')
            ->orderByDesc('meeting_date')
            ->paginate(15)
            ->withQueryString();

        return Inertia::render('meetings/index', [
            'project'  => $project->only('id', 'name'),
            'meetings' => MeetingResource::collection($meetings),
            'can'      => ['create' => request()->user()->can('create', Meeting::class)],
        ]);
    }

    public function show(Project $project, Meeting $meeting): Response
    {
        $this->authorize('view', $meeting);

        $meeting->load(['project', 'organizer']);

        return Inertia::render('meetings/show', [
            'meeting' => new MeetingResource($meeting),
            'can'     => [
                'update' => request()->user()->can('update', $meeting),
                'delete' => request()->user()->can('delete', $meeting),
            ],
        ]);
    }

    public function create(Project $project): Response
    {
        $this->authorize('create', Meeting::class);

        return Inertia::render('meetings/create', [
            'project' => $project->only('id', 'name'),
        ]);
    }

    public function store(StoreMeetingRequest $request): RedirectResponse
    {
        $meeting = Meeting::create([
            ...$request->validated(),
            'created_by' => $request->user()->id,
        ]);

        return to_route('projects.meetings.index', $meeting->project_id)
            ->with('toast', ['type' => 'success', 'message' => 'Réunion créée avec succès.']);
    }

    public function edit(Project $project, Meeting $meeting): Response
    {
        $this->authorize('update', $meeting);

        $meeting->load('project');

        return Inertia::render('meetings/edit', [
            'meeting' => new MeetingResource($meeting),
        ]);
    }

    public function update(UpdateMeetingRequest $request, Project $project, Meeting $meeting): RedirectResponse
    {
        $meeting->update($request->validated());

        return to_route('projects.meetings.show', [$project, $meeting])
            ->with('toast', ['type' => 'success', 'message' => 'Réunion mise à jour avec succès.']);
    }

    public function destroy(Project $project, Meeting $meeting): RedirectResponse
    {
        $this->authorize('delete', $meeting);

        $meeting->delete();

        return to_route('projects.meetings.index', $project)
            ->with('toast', ['type' => 'success', 'message' => 'Réunion supprimée.']);
    }
}
