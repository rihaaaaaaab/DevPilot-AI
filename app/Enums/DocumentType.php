<?php

namespace App\Enums;

enum DocumentType: string
{
    case CahierDesCharges = 'cahier_des_charges';
    case Contrat          = 'contrat';
    case Image            = 'image';
    case Pdf              = 'pdf';
    case CaptureEcran     = 'capture_ecran';
    case Autre            = 'autre';

    public function label(): string
    {
        return match($this) {
            self::CahierDesCharges => 'Cahier des charges',
            self::Contrat          => 'Contrat',
            self::Image            => 'Image',
            self::Pdf              => 'PDF',
            self::CaptureEcran     => 'Capture écran',
            self::Autre            => 'Autre',
        };
    }

    public function icon(): string
    {
        return match($this) {
            self::CahierDesCharges => 'file-text',
            self::Contrat          => 'file-signature',
            self::Image            => 'image',
            self::Pdf              => 'file-type',
            self::CaptureEcran     => 'monitor',
            self::Autre            => 'file',
        };
    }
}
