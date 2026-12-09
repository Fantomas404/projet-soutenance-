<?php

namespace App\Enums;

enum StatutAnnee: string
{
    case EN_COURS  = 'EN_COURS';
    case TERMINEE  = 'TERMINEE';

    /**
     * Libellé lisible pour l'affichage.
     */
    public function label(): string
    {
        return match($this) {
            StatutAnnee::EN_COURS => 'En cours',
            StatutAnnee::TERMINEE => 'Terminée',
        };
    }

    /**
     * Vérifie si l'année est en cours.
     */
    public function estEnCours(): bool
    {
        return $this === self::EN_COURS;
    }
}
