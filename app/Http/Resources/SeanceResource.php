<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class SeanceResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     */
    public function toArray(Request $request): array
    {
        return [
            'id'                  => $this->id,
            'date'                => $this->date,
            'heure_debut'         => $this->heure_debut,
            'heure_fin'           => $this->heure_fin,
            'salle'               => $this->salle,
            'statut'              => $this->statut,
            'emploi_du_temps_id'  => $this->emploi_du_temps_id,
            'cours'               => $this->whenLoaded('cours', fn() => [
                'id'       => $this->cours->id,
                'intitule' => $this->cours->intitule,
            ]),
            'professeur'          => $this->whenLoaded('professeur', fn() => [
                'id'         => $this->professeur->id,
                'specialite' => $this->professeur->specialite,
                'nom'        => $this->professeur->utilisateur->nom ?? null,
                'prenom'     => $this->professeur->utilisateur->prenom ?? null,
            ]),
            'pointages_count'     => $this->whenCounted('pointages'),
            'absences_count'      => $this->whenCounted('absences'),
            'created_at'          => $this->created_at?->toIso8601String(),
            'updated_at'          => $this->updated_at?->toIso8601String(),
        ];
    }
}
