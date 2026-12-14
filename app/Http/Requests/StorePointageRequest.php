<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StorePointageRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'etudiant_id' => 'required|exists:etudiants,id',
            'seance_id'   => 'required|exists:seances,id',
            // Par défaut : pointage de début de cours
            'type'        => 'sometimes|in:DEBUT_COURS,FIN_COURS',
            // present / absent / retard (saisie manuelle du professeur) ; valide par défaut
            'statut'      => 'sometimes|in:present,absent,retard,valide',
        ];
    }
}
