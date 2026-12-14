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
        $requis = ($this->isMethod('put') || $this->isMethod('patch')) ? 'sometimes' : 'required';

        return [
            'montant'       => "$requis|numeric|min:0",
            'date_paiement' => "$requis|date",
            'mois'          => 'nullable|string|max:30',
            'recu'          => 'nullable|string|max:100',
            'statut'        => "$requis|in:en_attente,valide,rejete",
            'etudiant_id'   => "$requis|exists:etudiants,id",
        ];
    }
}
