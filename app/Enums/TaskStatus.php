<?php

namespace App\Enums;

enum TaskStatus: string
{
    case Todo       = 'todo';
    case InProgress = 'in_progress';
    case InReview   = 'in_review';
    case Done       = 'done';

    public function label(): string
    {
        return match($this) {
            self::Todo       => 'À faire',
            self::InProgress => 'En cours',
            self::InReview   => 'En révision',
            self::Done       => 'Terminée',
        };
    }

    public function color(): string
    {
        return match($this) {
            self::Todo       => 'gray',
            self::InProgress => 'blue',
            self::InReview   => 'yellow',
            self::Done       => 'green',
        };
    }

    public function isTerminal(): bool
    {
        return $this === self::Done;
    }
}
