<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class PaiementResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     */
    public function toArray(Request $request): array
    {
        return [
            'id'             => $this->id,
            'montant'        => (float) $this->montant,
            'date_paiement'  => $this->date_paiement,
            'recu'           => $this->recu,
            'statut'         => $this->statut,
            'etudiant'       => $this->whenLoaded('etudiant', fn() => [
                'id'        => $this->etudiant->id,
                'matricule' => $this->etudiant->matricule,
                'nom'       => $this->etudiant->utilisateur->nom ?? null,
                'prenom'    => $this->etudiant->utilisateur->prenom ?? null,
            ]),
            'created_at'     => $this->created_at?->toIso8601String(),
            'updated_at'     => $this->updated_at?->toIso8601String(),
        ];
    }
}
