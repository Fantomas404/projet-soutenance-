<?php

namespace App\Models;

use App\Enums\StatutAnnee;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class AnneeAcademique extends Model
{
    use HasFactory;

    protected $table = 'annees_academiques';

    protected $fillable = [
        'libelle',
        'date_debut',
        'date_fin',
        'statut',
    ];

    protected $casts = [
        'date_debut' => 'date',
        'date_fin'   => 'date',
        'statut'     => StatutAnnee::class,
    ];

    // -------------------------------------------------------------------------
    // Relations
    // -------------------------------------------------------------------------

    public function classes(): HasMany
    {
        return $this->hasMany(Classe::class, 'annee_academique_id');
    }

    public function emploisDuTemps(): HasMany
    {
        return $this->hasMany(EmploiDuTemps::class, 'annee_academique_id');
    }

    // -------------------------------------------------------------------------
    // Méthodes métier (du diagramme)
    // -------------------------------------------------------------------------

    /**
     * Vérifie si cette année académique est en cours.
     */
    public function estEnCours(): bool
    {
        return $this->statut === StatutAnnee::EN_COURS;
    }

    /**
     * Active cette année académique (passe toutes les autres en TERMINEE).
     */
    public function activer(): static
    {
        // Désactiver toutes les autres années en cours
        static::where('statut', StatutAnnee::EN_COURS)
              ->where('id', '!=', $this->id)
              ->update(['statut' => StatutAnnee::TERMINEE]);

        $this->update(['statut' => StatutAnnee::EN_COURS]);
        return $this;
    }

    /**
     * Clôture cette année académique.
     */
    public function cloturer(): static
    {
        $this->update(['statut' => StatutAnnee::TERMINEE]);
        return $this;
    }

    /**
     * Retourne l'année académique en cours (ou null).
     */
    public static function enCours(): ?static
    {
        return static::where('statut', StatutAnnee::EN_COURS)->first();
    }
}
