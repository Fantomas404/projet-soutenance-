<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class LecteurBiometrique extends Model
{
    use HasFactory;

    /**
     * The table associated with the model.
     *
     * @var string
     */
    protected $table = 'lecteurs_biometriques';

    /**
     * The attributes that are mass assignable.
     *
     * @var array<int, string>
     */
    protected $fillable = [
        'emplacement',
        'etat',
        'modele',
    ];

    // -------------------------------------------------------------------------
    // Méthodes métier
    // -------------------------------------------------------------------------

    /**
     * Capturer l'empreinte digitale via le lecteur biométrique.
     * L'intégration matérielle réelle est assurée par un service dédié.
     *
     * @return string|null Données brutes de l'empreinte ou null en cas d'échec
     */
    public function capturerEmpreinte(): ?string
    {
        // Délégation au service biométrique hardware
        return null;
    }

    /**
     * Vérifier une empreinte capturée par rapport aux données stockées.
     */
    public function verifierEmpreinte(string $empreinteCapturee, string $empreinteReference): bool
    {
        // Comparaison via le moteur biométrique (implémentation dans BiometricService)
        return hash_equals($empreinteReference, $empreinteCapturee);
    }

    /**
     * Enregistrer l'empreinte d'un utilisateur dans le système.
     */
    public function enregistrerEmpreinte(int $utilisateurId, string $empreinte): bool
    {
        return (bool) Utilisateur::where('id', $utilisateurId)
            ->update(['empreinte' => $empreinte]);
    }
}
