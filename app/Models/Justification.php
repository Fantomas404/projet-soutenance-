<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Justification extends Model
{
    use HasFactory;

    /**
     * The attributes that are mass assignable.
     *
     * @var array<int, string>
     */
    protected $fillable = [
        'motif',
        'piece_jointe',
        'date_depot',
        'statut',
        'absence_id',
    ];

    /**
     * The attributes that should be cast.
     *
     * @var array<string, string>
     */
    protected $casts = [
        'date_depot' => 'date',
    ];

    // -------------------------------------------------------------------------
    // Relations
    // -------------------------------------------------------------------------

    public function absence(): BelongsTo
    {
        return $this->belongsTo(Absence::class);
    }

    // -------------------------------------------------------------------------
    // Méthodes métier
    // -------------------------------------------------------------------------

    public function valider(): static
    {
        $this->update(['statut' => 'validee']);
        $this->absence->marquerJustifiee();
        return $this;
    }

    public function refuser(): static
    {
        $this->update(['statut' => 'refusee']);
        return $this;
    }
}
