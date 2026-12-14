<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class CahierDeTexte extends Model
{
    use HasFactory;

    protected $table = 'cahiers_de_texte';

    protected $fillable = [
        // 'annee_academique' supprimé — plus présent dans le diagramme
        'cours_id',
        'professeur_id',
    ];

    // -------------------------------------------------------------------------
    // Relations
    // -------------------------------------------------------------------------

    public function cours(): BelongsTo
    {
        return $this->belongsTo(Cours::class);
    }

    public function professeur(): BelongsTo
    {
        return $this->belongsTo(Professeur::class);
    }

    public function entreesCahier(): HasMany
    {
        return $this->hasMany(EntreeCahier::class);
    }

    /**
     * Alias utilisé par le contrôleur (show, indexEntrees).
     */
    public function entrees(): HasMany
    {
        return $this->hasMany(EntreeCahier::class);
    }

    // -------------------------------------------------------------------------
    // Méthodes métier
    // -------------------------------------------------------------------------

    public function ajouterEntree(array $data): EntreeCahier
    {
        return $this->entreesCahier()->create($data);
    }
}
