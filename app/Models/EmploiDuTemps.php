<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class EmploiDuTemps extends Model
{
    use HasFactory;

    protected $table = 'emplois_du_temps';

    protected $fillable = [
        'semaine',
        'annee_academique_id',   // ← FK remplace l'ancien string
        'classe_id',
    ];

    // -------------------------------------------------------------------------
    // Relations
    // -------------------------------------------------------------------------

    public function anneeAcademique(): BelongsTo
    {
        return $this->belongsTo(AnneeAcademique::class, 'annee_academique_id');
    }

    public function classe(): BelongsTo
    {
        return $this->belongsTo(Classe::class);
    }

    public function seances(): HasMany
    {
        return $this->hasMany(Seance::class);
    }

    // -------------------------------------------------------------------------
    // Méthodes métier
    // -------------------------------------------------------------------------

    public function ajouterSeance(array $data): Seance
    {
        return $this->seances()->create($data);
    }

    public function modifierSeance(int $seanceId, array $data): Seance
    {
        $seance = $this->seances()->findOrFail($seanceId);
        $seance->update($data);
        return $seance->fresh();
    }
}
