<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class NotificationResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     */
    public function toArray(Request $request): array
    {
        return [
            'id'             => $this->id,
            'message'        => $this->message,
            'date_envoi'     => $this->date_envoi,
            'canal'          => $this->canal,
            'lu'             => (bool) $this->lu,
            'utilisateur'    => $this->whenLoaded('utilisateur', fn() => [
                'id'     => $this->utilisateur->id,
                'nom'    => $this->utilisateur->nom,
                'prenom' => $this->utilisateur->prenom,
                'email'  => $this->utilisateur->email,
            ]),
            'created_at'     => $this->created_at?->toIso8601String(),
            'updated_at'     => $this->updated_at?->toIso8601String(),
        ];
    }
}
