<?php

namespace App\Enums;

enum AiGenerationType: string
{
    case CahierDesCharges = 'cahier_des_charges';
    case Fonctionnalites  = 'fonctionnalites';
    case UserStories      = 'user_stories';
    case Taches           = 'taches';
    case Estimation       = 'estimation';
    case ResumeReunion    = 'resume_reunion';

    public function label(): string
    {
        return match($this) {
            self::CahierDesCharges => 'Cahier des charges',
            self::Fonctionnalites  => 'Fonctionnalités',
            self::UserStories      => 'User stories',
            self::Taches           => 'Tâches',
            self::Estimation       => 'Estimation',
            self::ResumeReunion    => 'Résumé de réunion',
        };
    }

    public function color(): string
    {
        return match($this) {
            self::CahierDesCharges => 'blue',
            self::Fonctionnalites  => 'purple',
            self::UserStories      => 'orange',
            self::Taches           => 'teal',
            self::Estimation       => 'green',
            self::ResumeReunion    => 'gray',
        };
    }
}
