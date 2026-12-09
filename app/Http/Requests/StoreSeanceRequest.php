<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreSeanceRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'date'               => 'required|date',
            'heure_debut'        => 'required|date_format:H:i',
            'heure_fin'          => 'required|date_format:H:i|after:heure_debut',
            'salle'              => 'required|string|max:50',
            'emploi_du_temps_id' => 'required|exists:emplois_du_temps,id',
            'cours_id'           => 'required|exists:cours,id',
            'professeur_id'      => 'required|exists:professeurs,id',
        ];
    }

    public function messages(): array
    {
        return [
            'heure_fin.after' => "L'heure de fin doit être après l'heure de début.",
        ];
    }
}
