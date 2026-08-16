<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Carbon;
use Spatie\Activitylog\Support\LogOptions;
use Spatie\Activitylog\Models\Concerns\LogsActivity;

/**
 * @property int         $id
 * @property string      $company_name
 * @property string      $contact_name
 * @property string      $email
 * @property string|null $phone
 * @property string|null $address
 * @property string|null $description
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
class Client extends Model
{
    use HasFactory;
    use LogsActivity;

    // -------------------------------------------------------------------------
    // Activity log
    // -------------------------------------------------------------------------

    public function getActivitylogOptions(): LogOptions
    {
        return LogOptions::defaults()
            ->logOnly(['company_name', 'contact_name', 'email'])
            ->logOnlyDirty()
            ->dontLogEmptyChanges();
    }

    // -------------------------------------------------------------------------
    // Mass assignment
    // -------------------------------------------------------------------------

    protected $fillable = [
        'company_name',
        'contact_name',
        'email',
        'phone',
        'address',
        'description',
    ];

    // -------------------------------------------------------------------------
    // Relations
    // -------------------------------------------------------------------------

    /** Projets rattachés à ce client. */
    public function projects(): HasMany
    {
        return $this->hasMany(Project::class);
    }
}
