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
        $requis = ($this->isMethod('put') || $this->isMethod('patch')) ? 'sometimes' : 'required';

        return [
            'nom'                 => "$requis|string|max:100",
            'niveau'              => "$requis|string|max:50",
            'annee_academique_id' => 'nullable|exists:annees_academiques,id',
        ];
    }

    public function messages(): array
    {
        return [
            'nom.required'    => 'Le nom de la classe est obligatoire.',
            'niveau.required' => 'Le niveau est obligatoire.',
        ];
    }
}
