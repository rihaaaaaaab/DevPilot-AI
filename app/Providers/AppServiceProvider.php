<?php

namespace App\Providers;

use App\Models\AiGeneration;
use App\Models\Client;
use App\Models\Comment;
use App\Models\Document;
use App\Models\Meeting;
use App\Models\Project;
use App\Models\Task;
use App\Observers\TaskObserver;
use App\Policies\AiGenerationPolicy;
use App\Policies\ClientPolicy;
use App\Policies\CommentPolicy;
use App\Policies\DocumentPolicy;
use App\Policies\MeetingPolicy;
use App\Policies\ProjectPolicy;
use App\Policies\TaskPolicy;
use Carbon\CarbonImmutable;
use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Support\Facades\Date;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\ServiceProvider;
use Illuminate\Validation\Rules\Password;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        $this->configurePolicies();
        $this->configureDefaults();

        Task::observe(TaskObserver::class);
    }

    /**
     * Enregistrement explicite des policies.
     * Laravel peut découvrir automatiquement les policies (App\Models\Foo → App\Policies\FooPolicy),
     * mais l'enregistrement explicite est plus robuste et visible.
     */
    protected function configurePolicies(): void
    {
        // Bypass global : l'administrateur passe toutes les gates sans vérification.
        // Doit être déclaré AVANT l'enregistrement des policies.
        Gate::before(function (\App\Models\User $user, string $ability): ?bool {
            if ($user->hasRole('administrateur')) {
                return true;
            }

            return null; // délègue à la policy concernée
        });

        Gate::policy(Client::class,       ClientPolicy::class);
        Gate::policy(Project::class,      ProjectPolicy::class);
        Gate::policy(Task::class,         TaskPolicy::class);
        Gate::policy(Comment::class,      CommentPolicy::class);
        Gate::policy(Document::class,     DocumentPolicy::class);
        Gate::policy(Meeting::class,      MeetingPolicy::class);
        Gate::policy(AiGeneration::class, AiGenerationPolicy::class);
    }

    /**
     * Configure default behaviors for production-ready applications.
     */
    protected function configureDefaults(): void
    {
        // Inertia n'a pas besoin de l'enveloppe "data" des API Resources :
        // sans ça, chaque resource passée en prop serait imbriquée sous `.data`
        // côté frontend (ex: project.data.name au lieu de project.name).
        JsonResource::withoutWrapping();

        Date::use(CarbonImmutable::class);

        DB::prohibitDestructiveCommands(
            app()->isProduction(),
        );

        Password::defaults(fn (): ?Password => app()->isProduction()
            ? Password::min(12)
                ->mixedCase()
                ->letters()
                ->numbers()
                ->symbols()
                ->uncompromised()
            : null,
        );
    }
}
