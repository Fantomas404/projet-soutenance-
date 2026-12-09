<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreEtudiantRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'nom'            => 'required|string|max:100',
            'prenom'         => 'required|string|max:100',
            'email'          => 'required|email|unique:utilisateurs,email',
            'mot_de_passe'   => 'required|string|min:8',
            'telephone'      => 'nullable|string|max:20',
            'matricule'      => 'required|string|unique:etudiants,matricule',
            'date_naissance' => 'required|date',
        ];
    }

    public function messages(): array
    {
        return [
            'email.unique'      => 'Cet email est déjà utilisé.',
            'matricule.unique'  => 'Ce matricule est déjà attribué.',
            'date_naissance.date' => 'La date de naissance est invalide.',
        ];
    }
}
