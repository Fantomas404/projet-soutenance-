<?php

namespace App\Http\Requests;

use App\Models\Professeur;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreProfesseurRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $edition       = $this->isMethod('put') || $this->isMethod('patch');
        $utilisateurId = $edition ? Professeur::find($this->route('id'))?->utilisateur_id : null;
        $requis        = $edition ? 'sometimes' : 'required';

        return [
            'nom'          => "$requis|string|max:100",
            'prenom'       => "$requis|string|max:100",
            'email'        => [$requis, 'email', Rule::unique('utilisateurs', 'email')->ignore($utilisateurId)],
            'mot_de_passe' => $edition ? 'nullable|string|min:8' : 'required_without:password|nullable|string|min:8',
            'password'     => $edition ? 'nullable|string|min:8' : 'required_without:mot_de_passe|nullable|string|min:8',
            'telephone'    => ['nullable', 'regex:/^[0-9]{7,15}$/'],
            'specialite'   => "$requis|string|max:150",
        ];
    }

    public function messages(): array
    {
        return [
            'email.unique'    => 'Cet e-mail est déjà utilisé.',
            'telephone.regex' => 'Le numéro de téléphone ne doit contenir que des chiffres (7 à 15 chiffres).',
        ];
    }
}
