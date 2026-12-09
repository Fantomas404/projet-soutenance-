<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class EtudiantResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     */
    public function toArray(Request $request): array
    {
        return [
            'id'             => $this->id,
            'matricule'      => $this->matricule,
            'date_naissance' => $this->date_naissance,
            'utilisateur'    => [
                'id'        => $this->utilisateur->id ?? null,
                'nom'       => $this->utilisateur->nom ?? null,
                'prenom'    => $this->utilisateur->prenom ?? null,
                'email'     => $this->utilisateur->email ?? null,
                'telephone' => $this->utilisateur->telephone ?? null,
                'empreinte' => $this->utilisateur->empreinte ?? null,
            ],
            'classes'        => $this->whenLoaded('classes', function () {
                return $this->classes->map(fn($c) => [
                    'id'     => $c->id,
                    'nom'    => $c->nom,
                    'niveau' => $c->niveau,
                ]);
            }),
            'created_at'     => $this->created_at?->toIso8601String(),
            'updated_at'     => $this->updated_at?->toIso8601String(),
        ];
    }
}
