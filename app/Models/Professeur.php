<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Professeur extends Model
{
    use HasFactory;

    /**
     * The table associated with the model.
     *
     * @var string
     */
    protected $table = 'professeurs';

    /**
     * The attributes that are mass assignable.
     *
     * @var array<int, string>
     */
    protected $fillable = [
        'utilisateur_id',
        'specialite',
    ];

    // -------------------------------------------------------------------------
    // Relations
    // -------------------------------------------------------------------------

    public function utilisateur(): BelongsTo
    {
        return $this->belongsTo(Utilisateur::class);
    }

    public function seances(): HasMany
    {
        return $this->hasMany(Seance::class);
    }

    public function cahiersDeTexte(): HasMany
    {
        return $this->hasMany(CahierDeTexte::class);
    }

    // -------------------------------------------------------------------------
    // Méthodes métier
    // -------------------------------------------------------------------------

    public function remplirCahierTexte(int $cahierId, array $data): EntreeCahier
    {
        $cahier = $this->cahiersDeTexte()->findOrFail($cahierId);
        return $cahier->ajouterEntree($data);
    }

    public function consulterHistoriqueCahier(): \Illuminate\Support\Collection
    {
        return $this->cahiersDeTexte()->with('entreesCahier')->get();
    }

    public function consulterEmploiDuTemps(): \Illuminate\Support\Collection
    {
        return $this->seances()->with('emploiDuTemps')->get();
    }

    public function effectuerPointage(array $data): Pointage
    {
        // Le professeur valide la fin de cours via un pointage de type FIN_COURS
        return Pointage::create($data);
    }

    public function verifierPresences(int $seanceId): \Illuminate\Support\Collection
    {
        return Pointage::where('seance_id', $seanceId)->with('etudiant')->get();
    }

    public function justifierAbsence(int $absenceId, array $data): Justification
    {
        $absence = Absence::findOrFail($absenceId);
        return $absence->justification()->create($data);
    }

    public function consulterNotifications(): \Illuminate\Support\Collection
    {
        return $this->utilisateur->notifications()->latest()->get();
    }

    public function validerFinCours(int $seanceId): Seance
    {
        $seance = $this->seances()->findOrFail($seanceId);
        $seance->terminer();
        return $seance;
    }
}
