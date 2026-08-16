<?php

namespace App\Enums;

enum ProjectStatus: string
{
    case Draft = 'draft';
    case InProgress = 'in_progress';
    case OnHold = 'on_hold';
    case Completed = 'completed';
    case Cancelled = 'cancelled';

    public function label(): string
    {
        return match($this) {
            self::Draft      => 'Brouillon',
            self::InProgress => 'En cours',
            self::OnHold     => 'En pause',
            self::Completed  => 'Terminé',
            self::Cancelled  => 'Annulé',
        };
    }

    public function color(): string
    {
        return match($this) {
            self::Draft      => 'gray',
            self::InProgress => 'blue',
            self::OnHold     => 'yellow',
            self::Completed  => 'green',
            self::Cancelled  => 'red',
        };
    }

    /** Statuts considérés comme « actifs » (non terminaux). */
    public static function activeValues(): array
    {
        return [self::Draft->value, self::InProgress->value, self::OnHold->value];
    }
}
