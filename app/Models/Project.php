<?php

namespace App\Models;

use App\Enums\ProjectPriority;
use App\Enums\ProjectStatus;
use App\Enums\TaskStatus;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Carbon;
use Spatie\Activitylog\Support\LogOptions;
use Spatie\Activitylog\Models\Concerns\LogsActivity;

/**
 * @property int             $id
 * @property int             $client_id
 * @property string          $name
 * @property string|null     $description
 * @property ProjectStatus   $status
 * @property ProjectPriority $priority
 * @property float           $budget
 * @property Carbon|null     $start_date
 * @property Carbon|null     $end_date
 * @property int             $progress
 * @property Carbon|null     $created_at
 * @property Carbon|null     $updated_at
 *
 * @method static Builder|Project active()
 */
class Project extends Model
{
    use HasFactory;
    use LogsActivity;

    // -------------------------------------------------------------------------
    // Activity log
    // -------------------------------------------------------------------------

    public function getActivitylogOptions(): LogOptions
    {
        return LogOptions::defaults()
            ->logOnly(['name', 'status', 'priority', 'budget'])
            ->logOnlyDirty()
            ->dontLogEmptyChanges();
    }

    // -------------------------------------------------------------------------
    // Mass assignment
    // -------------------------------------------------------------------------

    protected $fillable = [
        'client_id',
        'name',
        'description',
        'status',
        'priority',
        'budget',
        'start_date',
        'end_date',
        'progress',
    ];

    // -------------------------------------------------------------------------
    // Casts
    // -------------------------------------------------------------------------

    protected function casts(): array
    {
        return [
            'status'     => ProjectStatus::class,
            'priority'   => ProjectPriority::class,
            'budget'     => 'decimal:2',
            'start_date' => 'date',
            'end_date'   => 'date',
            'progress'   => 'integer',
        ];
    }

    // -------------------------------------------------------------------------
    // Scopes
    // -------------------------------------------------------------------------

    /**
     * Projets non terminaux (draft, in_progress, on_hold).
     *
     * @param Builder<Project> $query
     * @return Builder<Project>
     */
    public function scopeActive(Builder $query): Builder
    {
        return $query->whereIn('status', ProjectStatus::activeValues());
    }

    // -------------------------------------------------------------------------
    // Progression automatique
    // -------------------------------------------------------------------------

    /**
     * Recalcule la progression du projet à partir de la proportion de tâches
     * terminées. Tant qu'aucune tâche n'existe, la progression saisie
     * manuellement est conservée.
     */
    public function recalculateProgress(): void
    {
        $total = $this->tasks()->count();

        if ($total === 0) {
            return;
        }

        $done = $this->tasks()->where('status', TaskStatus::Done->value)->count();

        $this->update(['progress' => (int) round($done / $total * 100)]);
    }

    // -------------------------------------------------------------------------
    // Relations
    // -------------------------------------------------------------------------

    public function client(): BelongsTo
    {
        return $this->belongsTo(Client::class);
    }

    /** Membres de l'équipe affectés au projet. */
    public function users(): BelongsToMany
    {
        return $this->belongsToMany(User::class, 'project_user')
            ->withPivot('role_on_project')
            ->withTimestamps();
    }

    public function tasks(): HasMany
    {
        return $this->hasMany(Task::class);
    }

    public function documents(): HasMany
    {
        return $this->hasMany(Document::class);
    }

    public function meetings(): HasMany
    {
        return $this->hasMany(Meeting::class);
    }

    public function aiGenerations(): HasMany
    {
        return $this->hasMany(AiGeneration::class);
    }
}
