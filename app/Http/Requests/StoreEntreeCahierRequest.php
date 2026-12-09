<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreEntreeCahierRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'date'               => 'required|date',
            'contenu'            => 'required|string',
            'heure_debut'        => 'required|date_format:H:i',
            'heure_fin'          => 'required|date_format:H:i|after:heure_debut',
        ];
    }
}
