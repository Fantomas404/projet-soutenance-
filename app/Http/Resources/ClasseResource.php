<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ClasseResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     */
    public function toArray(Request $request): array
    {
        return [
            'id'               => $this->id,
            'nom'              => $this->nom,
            'niveau'           => $this->niveau,
            'annee_academique' => $this->annee_academique,
            'etudiants_count'  => $this->whenCounted('etudiants'),
            'etudiants'        => $this->whenLoaded('etudiants', function () {
                return $this->etudiants->map(fn($e) => [
                    'id'        => $e->id,
                    'matricule' => $e->matricule,
                    'nom'       => $e->utilisateur->nom ?? null,
                    'prenom'    => $e->utilisateur->prenom ?? null,
                ]);
            }),
            'cours'            => $this->whenLoaded('cours', function () {
                return $this->cours->map(fn($c) => [
                    'id'       => $c->id,
                    'intitule' => $c->intitule,
                ]);
            }),
            'created_at'       => $this->created_at?->toIso8601String(),
            'updated_at'       => $this->updated_at?->toIso8601String(),
        ];
    }
}
