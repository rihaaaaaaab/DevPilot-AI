<?php

namespace App\Http\Controllers;

use App\Enums\AiGenerationType;
use App\Enums\TaskPriority;
use App\Enums\TaskStatus;
use App\Http\Resources\AiGenerationResource;
use App\Models\AiGeneration;
use App\Models\Project;
use App\Models\Task;
use App\Services\AiGenerationService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;
use RuntimeException;

class AiGenerationController extends Controller
{
    public function __construct(
        private readonly AiGenerationService $aiService,
    ) {}

    /**
     * Page IA d'un projet — historique des générations.
     */
    public function index(Project $project): Response
    {
        $this->authorize('view', $project);

        $generations = $project->aiGenerations()
            ->with('user')
            ->latest()
            ->get();

        return Inertia::render('projects/ai', [
            'project' => $project->only('id', 'name'),
            'generations' => AiGenerationResource::collection($generations),
            'can' => ['generate' => request()->user()->can('create', AiGeneration::class)],
        ]);
    }

    /**
     * POST /ai-generations
     * Lance une génération IA selon le type et persiste le résultat.
     */
    public function store(Request $request): RedirectResponse
    {
        $this->authorize('create', AiGeneration::class);

        $request->validate([
            'project_id' => ['required', 'integer', 'exists:projects,id'],
            'type' => ['required', Rule::enum(AiGenerationType::class)],
            'input_prompt' => [
                Rule::requiredIf(fn () => $request->input('type') !== AiGenerationType::Taches->value),
                'nullable', 'string', 'min:10', 'max:10000',
            ],
        ], [
            'project_id.required' => 'Le projet est obligatoire.',
            'project_id.exists' => 'Le projet sélectionné n\'existe pas.',
            'type.required' => 'Le type de génération est obligatoire.',
            'input_prompt.required' => 'Le prompt est obligatoire.',
            'input_prompt.min' => 'Le prompt doit contenir au moins 10 caractères.',
            'input_prompt.max' => 'Le prompt ne peut pas dépasser 10 000 caractères.',
        ]);

        $project = Project::findOrFail($request->project_id);
        $user = $request->user();
        $type = AiGenerationType::from($request->type);
        $prompt = $request->input_prompt;

        // Le découpage en tâches part des User Stories déjà générées pour ce projet,
        // pas d'un prompt libre.
        if ($type === AiGenerationType::Taches) {
            $latestUserStories = $project->aiGenerations()
                ->where('type', AiGenerationType::UserStories)
                ->latest()
                ->first();

            if (! $latestUserStories) {
                return back()->withErrors([
                    'input_prompt' => 'Générez d\'abord des User Stories pour ce projet avant de créer les tâches.',
                ]);
            }

            $userStories = json_decode($latestUserStories->output_content, true) ?? [];
        }

        try {
            $result = match ($type) {
                AiGenerationType::CahierDesCharges => $this->aiService->generateCahierDesCharges($prompt, $project, $user),
                AiGenerationType::Fonctionnalites => $this->aiService->generateFonctionnalites($prompt, $project, $user),
                AiGenerationType::UserStories => $this->aiService->generateUserStories($prompt, $project, $user),
                AiGenerationType::Taches => $this->aiService->generateTaches($userStories, $project, $user),
                AiGenerationType::Estimation => $this->aiService->generateEstimation($prompt, $project, $user),
                AiGenerationType::ResumeReunion => $this->aiService->generateResumeReunion($prompt, $project, $user),
            };
        } catch (RuntimeException $e) {
            return back()
                ->withErrors(['input_prompt' => $e->getMessage()])
                ->withInput();
        }

        $message = 'Génération terminée avec succès.';

        // Les tâches générées deviennent de vraies tâches du projet, dont la
        // progression avancera automatiquement au fil de leur avancement.
        if ($type === AiGenerationType::Taches) {
            $created = $this->createTasksFromGeneration($project, $result);
            $message = $created > 0
                ? "{$created} tâche(s) créée(s) à partir des User Stories."
                : 'Aucune tâche exploitable n\'a été trouvée dans le résultat généré.';
        }

        return to_route('projects.ai.index', $project)
            ->with('toast', ['type' => 'success', 'message' => $message]);
    }

    /**
     * Crée de vraies tâches de projet à partir du découpage généré par l'IA.
     *
     * @param  array<int, array{titre?: string, description?: string, estimation_heures?: int}>  $tasks
     */
    private function createTasksFromGeneration(Project $project, array $tasks): int
    {
        $created = 0;

        foreach ($tasks as $taskData) {
            if (empty($taskData['titre'])) {
                continue;
            }

            Task::create([
                'project_id' => $project->id,
                'title' => $taskData['titre'],
                'description' => $taskData['description'] ?? null,
                'status' => TaskStatus::Todo,
                'priority' => TaskPriority::Medium,
            ]);

            $created++;
        }

        return $created;
    }

    /**
     * PATCH /ai-generations/{aiGeneration}
     * Modifie le résultat d'une génération existante.
     */
    public function update(Request $request, AiGeneration $aiGeneration): RedirectResponse
    {
        $this->authorize('update', $aiGeneration);

        $request->validate([
            'output_content' => ['required', 'string', 'max:50000'],
        ], [
            'output_content.required' => 'Le contenu ne peut pas être vide.',
            'output_content.max' => 'Le contenu ne peut pas dépasser 50 000 caractères.',
        ]);

        $aiGeneration->update(['output_content' => $request->output_content]);

        return back()
            ->with('toast', ['type' => 'success', 'message' => 'Génération mise à jour.']);
    }

    /**
     * DELETE /ai-generations/{aiGeneration}
     */
    public function destroy(AiGeneration $aiGeneration): RedirectResponse
    {
        $this->authorize('delete', $aiGeneration);

        $projectId = $aiGeneration->project_id;
        $aiGeneration->delete();

        return to_route('projects.ai.index', $projectId)
            ->with('toast', ['type' => 'success', 'message' => 'Génération supprimée.']);
    }
}
