<?php

namespace App\Http\Controllers;

use App\Models\AiGeneration;
use App\Models\Client;
use App\Models\Comment;
use App\Models\Document;
use App\Models\Meeting;
use App\Models\Project;
use App\Models\Task;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Inertia\Inertia;
use Inertia\Response;
use Spatie\Activitylog\Models\Activity;

class DashboardController extends Controller
{
    public function __invoke(Request $request): Response
    {
        $user = $request->user();

        // ── Stats ─────────────────────────────────────────────────────────────
        $isRestricted = $user->hasRole(['developpeur', 'designer', 'client']);

        // Base query projects selon le rôle
        $projectsBase = Project::query();
        if ($isRestricted) {
            $projectsBase->whereHas('users', fn ($q) => $q->where('users.id', $user->id));
        }

        $stats = [
            'clients_count' => $user->can('clients.view')
                ? Client::count()
                : 0,
            'projects_count' => (clone $projectsBase)->count(),
            'active_projects_count' => (clone $projectsBase)->active()->count(),
            'tasks_count' => Task::when($isRestricted, fn ($q) => $q->whereHas(
                'project.users', fn ($q2) => $q2->where('users.id', $user->id)
            ))->count(),
            'overdue_tasks_count' => Task::overdue()
                ->when($isRestricted, fn ($q) => $q->whereHas(
                    'project.users', fn ($q2) => $q2->where('users.id', $user->id)
                ))->count(),
            'my_tasks_count' => Task::assignedTo($user)
                ->whereNotIn('status', ['done'])
                ->count(),
        ];

        // ── Activité récente ──────────────────────────────────────────────────
        $recentActivity = $this->buildRecentActivity();

        return Inertia::render('dashboard', [
            'stats' => $stats,
            'recent_activity' => $recentActivity,
        ]);
    }

    /**
     * Construit le flux "activité récente" à partir du journal d'audit
     * (spatie/laravel-activitylog), toutes actions confondues.
     */
    private function buildRecentActivity(): array
    {
        return Activity::query()
            ->with('causer')
            ->latest()
            ->limit(15)
            ->get()
            ->map(fn (Activity $activity) => $this->mapActivity($activity))
            ->filter()
            ->values()
            ->all();
    }

    private function mapActivity(Activity $activity): ?array
    {
        $type = match ($activity->subject_type) {
            Client::class => 'client',
            Project::class => 'project',
            Task::class => 'task',
            Comment::class => 'comment',
            Document::class => 'document',
            Meeting::class => 'meeting',
            AiGeneration::class => 'ai_generation',
            default => null,
        };

        if ($type === null) {
            return null;
        }

        $attributes = $activity->attribute_changes?->get('attributes', []) ?? [];
        $event = match ($activity->event) {
            'created' => 'créé',
            'updated' => 'modifié',
            'deleted' => 'supprimé',
            default => $activity->event ?? '',
        };

        return [
            'type' => $type,
            'id' => $activity->id,
            'label' => $this->activityLabel($type, $attributes),
            'sub_label' => trim(($activity->causer?->name ?? 'Système')." — {$event}"),
            'href' => $this->activityHref($type, $activity->subject_id, $attributes),
            'date' => $this->humanDate($activity->created_at),
        ];
    }

    /** @param  array<string, mixed>  $attributes */
    private function activityLabel(string $type, array $attributes): string
    {
        return match ($type) {
            'client' => $attributes['company_name'] ?? 'Client',
            'project' => $attributes['name'] ?? 'Projet',
            'task' => $attributes['title'] ?? 'Tâche',
            'comment' => 'Commentaire',
            'document' => $attributes['name'] ?? 'Document',
            'meeting' => $attributes['subject'] ?? 'Réunion',
            'ai_generation' => 'Génération IA',
            default => 'Activité',
        };
    }

    /** @param  array<string, mixed>  $attributes */
    private function activityHref(string $type, ?int $subjectId, array $attributes): string
    {
        return match ($type) {
            'client' => "/clients/{$subjectId}",
            'project' => "/projects/{$subjectId}",
            'task' => "/tasks/{$subjectId}",
            'comment' => isset($attributes['task_id']) ? "/tasks/{$attributes['task_id']}" : '#',
            'document' => isset($attributes['project_id']) ? "/projects/{$attributes['project_id']}/documents/{$subjectId}" : '#',
            'meeting' => isset($attributes['project_id']) ? "/projects/{$attributes['project_id']}/meetings/{$subjectId}" : '#',
            'ai_generation' => isset($attributes['project_id']) ? "/projects/{$attributes['project_id']}/ai" : '#',
            default => '#',
        };
    }

    private function humanDate(Carbon|string|null $date): string
    {
        if (! $date) {
            return '';
        }

        $carbon = $date instanceof Carbon ? $date : Carbon::parse($date);

        return $carbon->diffForHumans();
    }
}
