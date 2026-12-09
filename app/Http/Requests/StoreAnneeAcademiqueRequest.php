<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreAnneeAcademiqueRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'libelle'    => 'required|string|max:50',           // ex: "2026-2027"
            'date_debut' => 'required|date',
            'date_fin'   => 'required|date|after:date_debut',
            'statut'     => 'sometimes|in:EN_COURS,TERMINEE',
        ];
    }

    public function messages(): array
    {
        return [
            'date_fin.after'   => "La date de fin doit être postérieure à la date de début.",
            'libelle.required' => "Le libellé de l'année académique est obligatoire (ex: 2026-2027).",
        ];
    }
}
