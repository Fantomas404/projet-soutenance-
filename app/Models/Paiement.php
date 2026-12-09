<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Paiement extends Model
{
    use HasFactory;

    protected $fillable = [
        'montant',
        'date_paiement',
        'mois',          // ← nouveau champ du diagramme mis à jour
        'recu',
        'statut',
        'etudiant_id',
    ];

    protected $casts = [
        'montant'       => 'decimal:2',
        'date_paiement' => 'date',
    ];

    // -------------------------------------------------------------------------
    // Relations
    // -------------------------------------------------------------------------

    public function etudiant(): BelongsTo
    {
        return $this->belongsTo(Etudiant::class);
    }

    // -------------------------------------------------------------------------
    // Méthodes métier
    // -------------------------------------------------------------------------

    public function enregistrer(): static
    {
        $this->save();
        return $this;
    }

    public function verifierStatut(): string
    {
        return $this->statut;
    }
}
