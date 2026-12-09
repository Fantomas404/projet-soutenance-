<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StorePaiementRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'montant'       => 'required|numeric|min:0',
            'date_paiement' => 'required|date',
            'recu'          => 'nullable|string|max:100',
            'statut'        => 'required|in:en_attente,valide,rejete',
            'etudiant_id'   => 'required|exists:etudiants,id',
        ];
    }
}
