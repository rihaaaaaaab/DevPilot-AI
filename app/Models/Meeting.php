<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;
use Spatie\Activitylog\Support\LogOptions;
use Spatie\Activitylog\Models\Concerns\LogsActivity;

/**
 * @property int         $id
 * @property int         $project_id
 * @property int         $created_by
 * @property string      $subject
 * @property Carbon      $meeting_date
 * @property string|null $notes
 * @property string|null $decisions
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
class Meeting extends Model
{
    use HasFactory;
    use LogsActivity;

    // -------------------------------------------------------------------------
    // Activity log
    // -------------------------------------------------------------------------

    public function getActivitylogOptions(): LogOptions
    {
        return LogOptions::defaults()
            ->logOnly(['project_id', 'subject', 'meeting_date'])
            ->logOnlyDirty()
            ->dontLogEmptyChanges();
    }

    // -------------------------------------------------------------------------
    // Mass assignment
    // -------------------------------------------------------------------------

    protected $fillable = [
        'project_id',
        'created_by',
        'subject',
        'meeting_date',
        'notes',
        'decisions',
    ];

    // -------------------------------------------------------------------------
    // Casts
    // -------------------------------------------------------------------------

    protected function casts(): array
    {
        return [
            'meeting_date' => 'datetime',
        ];
    }

    // -------------------------------------------------------------------------
    // Relations
    // -------------------------------------------------------------------------

    public function project(): BelongsTo
    {
        return $this->belongsTo(Project::class);
    }

    /** Utilisateur ayant créé la réunion (clé étrangère non standard). */
    public function organizer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }
}
