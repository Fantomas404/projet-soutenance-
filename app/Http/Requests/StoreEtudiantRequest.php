<?php

namespace App\Http\Requests;

use App\Models\Etudiant;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreEtudiantRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        // En modification (PUT), les champs deviennent facultatifs
        // et l'e-mail de l'étudiant lui-même n'est pas considéré comme « déjà utilisé ».
        $edition       = $this->isMethod('put') || $this->isMethod('patch');
        $utilisateurId = $edition ? Etudiant::find($this->route('id'))?->utilisateur_id : null;
        $requis        = $edition ? 'sometimes' : 'required';

        return [
            'nom'            => "$requis|string|max:100",
            'prenom'         => "$requis|string|max:100",
            'email'          => [$requis, 'email', Rule::unique('utilisateurs', 'email')->ignore($utilisateurId)],
            'mot_de_passe'   => $edition ? 'nullable|string|min:8' : 'required_without:password|nullable|string|min:8',
            'password'       => $edition ? 'nullable|string|min:8' : 'required_without:mot_de_passe|nullable|string|min:8',
            'telephone'      => ['nullable', 'regex:/^[0-9]{7,15}$/'],
            'date_naissance' => "$requis|date|before:today",
            'classe_id'      => 'nullable|exists:classes,id',
        ];
    }

    public function messages(): array
    {
        return [
            'email.unique'          => 'Cet e-mail est déjà utilisé.',
            'telephone.regex'       => 'Le numéro de téléphone ne doit contenir que des chiffres (7 à 15 chiffres).',
            'date_naissance.before' => 'La date de naissance doit être antérieure à aujourd\'hui.',
        ];
    }
}
