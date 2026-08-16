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
 * @property int         $task_id
 * @property int         $user_id
 * @property string      $content
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
class Comment extends Model
{
    use HasFactory;
    use LogsActivity;

    // -------------------------------------------------------------------------
    // Activity log
    // -------------------------------------------------------------------------

    public function getActivitylogOptions(): LogOptions
    {
        return LogOptions::defaults()
            ->logOnly(['task_id'])
            ->logOnlyDirty()
            ->dontLogEmptyChanges();
    }

    // -------------------------------------------------------------------------
    // Mass assignment
    // -------------------------------------------------------------------------

    protected $fillable = [
        'task_id',
        'user_id',
        'content',
    ];

    // -------------------------------------------------------------------------
    // Relations
    // -------------------------------------------------------------------------

    public function task(): BelongsTo
    {
        return $this->belongsTo(Task::class);
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
