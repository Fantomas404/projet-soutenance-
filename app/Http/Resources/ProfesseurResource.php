<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ProfesseurResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     */
    public function toArray(Request $request): array
    {
        return [
            'id'         => $this->id,
            'specialite' => $this->specialite,
            'utilisateur' => [
                'id'        => $this->utilisateur->id ?? null,
                'nom'       => $this->utilisateur->nom ?? null,
                'prenom'    => $this->utilisateur->prenom ?? null,
                'email'     => $this->utilisateur->email ?? null,
                'telephone' => $this->utilisateur->telephone ?? null,
            ],
            'seances'    => $this->whenLoaded('seances', function () {
                return $this->seances->map(fn($s) => [
                    'id'          => $s->id,
                    'date'        => $s->date,
                    'heure_debut' => $s->heure_debut,
                    'heure_fin'   => $s->heure_fin,
                    'salle'       => $s->salle,
                    'statut'      => $s->statut,
                ]);
            }),
            'created_at' => $this->created_at?->toIso8601String(),
            'updated_at' => $this->updated_at?->toIso8601String(),
        ];
    }
}
