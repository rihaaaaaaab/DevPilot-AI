<?php

namespace App\Models;

use App\Enums\DocumentType;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Storage;
use Spatie\Activitylog\Support\LogOptions;
use Spatie\Activitylog\Models\Concerns\LogsActivity;

/**
 * @property int              $id
 * @property int              $project_id
 * @property int              $uploaded_by
 * @property string           $name
 * @property DocumentType     $type
 * @property string           $file_path
 * @property int|null         $file_size
 * @property Carbon|null      $created_at
 * @property Carbon|null      $updated_at
 */
class Document extends Model
{
    use HasFactory;
    use LogsActivity;

    // -------------------------------------------------------------------------
    // Activity log
    // -------------------------------------------------------------------------

    public function getActivitylogOptions(): LogOptions
    {
        return LogOptions::defaults()
            ->logOnly(['project_id', 'name', 'type'])
            ->logOnlyDirty()
            ->dontLogEmptyChanges();
    }

    // -------------------------------------------------------------------------
    // Mass assignment
    // -------------------------------------------------------------------------

    protected $fillable = [
        'project_id',
        'uploaded_by',
        'name',
        'type',
        'file_path',
        'file_size',
    ];

    // -------------------------------------------------------------------------
    // Casts
    // -------------------------------------------------------------------------

    protected function casts(): array
    {
        return [
            'type'      => DocumentType::class,
            'file_size' => 'integer',
        ];
    }

    // -------------------------------------------------------------------------
    // Accessors
    // -------------------------------------------------------------------------

    /** URL publique ou signée du fichier. */
    public function getUrlAttribute(): string
    {
        return Storage::url($this->file_path);
    }

    /** Taille formatée lisible (Ko / Mo). */
    public function getFormattedSizeAttribute(): ?string
    {
        if ($this->file_size === null) {
            return null;
        }

        if ($this->file_size >= 1_048_576) {
            return round($this->file_size / 1_048_576, 2) . ' Mo';
        }

        return round($this->file_size / 1_024, 1) . ' Ko';
    }

    // -------------------------------------------------------------------------
    // Relations
    // -------------------------------------------------------------------------

    public function project(): BelongsTo
    {
        return $this->belongsTo(Project::class);
    }

    /** Utilisateur ayant uploadé le document (clé étrangère non standard). */
    public function uploader(): BelongsTo
    {
        return $this->belongsTo(User::class, 'uploaded_by');
    }
}
