<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class PointageResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     */
    public function toArray(Request $request): array
    {
        return [
            'id'          => $this->id,
            'date_heure'  => $this->date_heure,
            'type'        => $this->type,   // DEBUT_COURS | FIN_COURS
            'statut'      => $this->statut,
            'etudiant'    => $this->whenLoaded('etudiant', fn() => [
                'id'        => $this->etudiant->id,
                'matricule' => $this->etudiant->matricule,
                'nom'       => $this->etudiant->utilisateur->nom ?? null,
                'prenom'    => $this->etudiant->utilisateur->prenom ?? null,
            ]),
            'seance'      => $this->whenLoaded('seance', fn() => [
                'id'          => $this->seance->id,
                'date'        => $this->seance->date,
                'heure_debut' => $this->seance->heure_debut,
                'heure_fin'   => $this->seance->heure_fin,
                'salle'       => $this->seance->salle,
            ]),
            'created_at'  => $this->created_at?->toIso8601String(),
            'updated_at'  => $this->updated_at?->toIso8601String(),
        ];
    }
}
