<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Administrateur extends Model
{
    use HasFactory;

    /**
     * The table associated with the model.
     *
     * @var string
     */
    protected $table = 'administrateurs';

    /**
     * The attributes that are mass assignable.
     *
     * @var array<int, string>
     */
    protected $fillable = [
        'utilisateur_id',
    ];

    // -------------------------------------------------------------------------
    // Relations
    // -------------------------------------------------------------------------

    public function utilisateur(): BelongsTo
    {
        return $this->belongsTo(Utilisateur::class);
    }

    // -------------------------------------------------------------------------
    // Méthodes métier
    // -------------------------------------------------------------------------

    public function gereProfesseurs(): \Illuminate\Support\Collection
    {
        return Professeur::with('utilisateur')->get();
    }

    public function affecterProfesseurs(int $professeurId, int $coursId): void
    {
        // Logique d'affectation d'un professeur à un cours (via une séance)
        // Implémentation concrète dans le service dédié
    }

    public function consulterAbsences(): \Illuminate\Support\Collection
    {
        return Absence::with(['etudiant.utilisateur', 'seance'])->get();
    }

    public function consulterJustifications(): \Illuminate\Support\Collection
    {
        return Justification::with('absence.etudiant.utilisateur')->get();
    }

    public function consulterCahierDeTexte(): \Illuminate\Support\Collection
    {
        return CahierDeTexte::with(['professeur.utilisateur', 'cours', 'entreesCahier'])->get();
    }

    public function envoyerNotifications(array $data): Notification
    {
        return Notification::create($data);
    }

    public function consulterStatutFinancier(): \Illuminate\Support\Collection
    {
        return Paiement::with('etudiant.utilisateur')->get();
    }

    public function gererClasses(): \Illuminate\Support\Collection
    {
        return Classe::with(['etudiants', 'cours'])->get();
    }

    public function gererCourseEmplois(): \Illuminate\Support\Collection
    {
        return EmploiDuTemps::with(['classe', 'seances'])->get();
    }

    public function gereLecteurs(): \Illuminate\Support\Collection
    {
        return LecteurBiometrique::all();
    }

    public function enregistrerEmpreintes(int $utilisateurId, string $empreinte): bool
    {
        return (bool) Utilisateur::where('id', $utilisateurId)
            ->update(['empreinte' => $empreinte]);
    }

    /**
     * Gérer les années académiques — nouvelle méthode du diagramme mis à jour.
     */
    public function gererAnneeAcademiques(): \Illuminate\Support\Collection
    {
        return AnneeAcademique::withCount(['classes', 'emploisDuTemps'])
                              ->orderByDesc('date_debut')
                              ->get();
    }
}
