<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreClasseRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'nom'              => 'required|string|max:100',
            'niveau'           => 'required|string|max:50',
            'annee_academique' => 'required|string|max:20',
        ];
    }

    public function messages(): array
    {
        return [
            'nom.required'              => 'Le nom de la classe est obligatoire.',
            'niveau.required'           => 'Le niveau est obligatoire.',
            'annee_academique.required' => 'L\'année académique est obligatoire.',
        ];
    }
}
