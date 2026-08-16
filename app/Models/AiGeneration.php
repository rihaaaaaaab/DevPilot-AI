<?php

namespace App\Models;

use App\Enums\AiGenerationType;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;
use Spatie\Activitylog\Support\LogOptions;
use Spatie\Activitylog\Models\Concerns\LogsActivity;

/**
 * @property int               $id
 * @property int               $project_id
 * @property int               $user_id
 * @property AiGenerationType  $type
 * @property string            $input_prompt
 * @property string            $output_content
 * @property Carbon|null       $created_at
 * @property Carbon|null       $updated_at
 */
class AiGeneration extends Model
{
    use HasFactory;
    use LogsActivity;

    // -------------------------------------------------------------------------
    // Activity log
    // -------------------------------------------------------------------------

    public function getActivitylogOptions(): LogOptions
    {
        return LogOptions::defaults()
            ->logOnly(['project_id', 'type'])
            ->logOnlyDirty()
            ->dontLogEmptyChanges();
    }

    // -------------------------------------------------------------------------
    // Mass assignment
    // -------------------------------------------------------------------------

    protected $fillable = [
        'project_id',
        'user_id',
        'type',
        'input_prompt',
        'output_content',
    ];

    // -------------------------------------------------------------------------
    // Casts
    // -------------------------------------------------------------------------

    protected function casts(): array
    {
        return [
            'type' => AiGenerationType::class,
        ];
    }

    // -------------------------------------------------------------------------
    // Relations
    // -------------------------------------------------------------------------

    public function project(): BelongsTo
    {
        return $this->belongsTo(Project::class);
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
