<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Etudiant extends Model
{
    use HasFactory;

    /**
     * The table associated with the model.
     *
     * @var string
     */
    protected $table = 'etudiants';

    /**
     * The attributes that are mass assignable.
     *
     * @var array<int, string>
     */
    protected $fillable = [
        'utilisateur_id',
        'matricule',
        'date_naissance',
    ];

    /**
     * The attributes that should be cast.
     *
     * @var array<string, string>
     */
    protected $casts = [
        'date_naissance' => 'date',
    ];

    // -------------------------------------------------------------------------
    // Matricule automatique
    // -------------------------------------------------------------------------

    protected static function booted(): void
    {
        static::creating(function (Etudiant $etudiant) {
            if (empty($etudiant->matricule)) {
                $etudiant->matricule = static::genererMatricule();
            }
        });
    }

    /**
     * Génère le prochain matricule au format ISI{année}{numéro sur 4 chiffres},
     * par exemple ISI20260001.
     */
    public static function genererMatricule(): string
    {
        $prefixe = 'ISI' . date('Y');

        $dernier = static::where('matricule', 'like', $prefixe . '%')
            ->lockForUpdate()
            ->orderByDesc('matricule')
            ->value('matricule');

        $numero = $dernier ? ((int) substr($dernier, strlen($prefixe))) + 1 : 1;

        return $prefixe . str_pad((string) $numero, 4, '0', STR_PAD_LEFT);
    }

    // -------------------------------------------------------------------------
    // Relations
    // -------------------------------------------------------------------------

    public function utilisateur(): BelongsTo
    {
        return $this->belongsTo(Utilisateur::class);
    }

    public function classes(): BelongsToMany
    {
        return $this->belongsToMany(Classe::class, 'etudiant_classe');
    }

    public function pointages(): HasMany
    {
        return $this->hasMany(Pointage::class);
    }

    public function absences(): HasMany
    {
        return $this->hasMany(Absence::class);
    }

    public function paiements(): HasMany
    {
        return $this->hasMany(Paiement::class);
    }

    // -------------------------------------------------------------------------
    // Méthodes métier
    // -------------------------------------------------------------------------

    public function consulterEmploiDuTemps(): \Illuminate\Support\Collection
    {
        return $this->classes()
            ->with('emploisDuTemps.seances')
            ->get()
            ->pluck('emploisDuTemps')
            ->flatten();
    }

    public function consulterNotifications(): \Illuminate\Support\Collection
    {
        return $this->utilisateur->notifications()->latest()->get();
    }

    public function effectuerPointage(array $data): Pointage
    {
        return $this->pointages()->create($data);
    }

    public function verifierPaiement(): bool
    {
        return $this->paiements()->where('statut', 'valide')->exists();
    }

    public function consulterPresences(): \Illuminate\Support\Collection
    {
        return $this->pointages()->with('seance')->latest()->get();
    }

    public function justifierAbsence(int $absenceId, array $data): Justification
    {
        $absence = $this->absences()->findOrFail($absenceId);
        return $absence->justification()->create($data);
    }
}
