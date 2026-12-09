<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreEmploiDuTempsRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'semaine'          => 'required|integer|min:1|max:52',
            'annee_academique' => 'required|string|max:20',
            'classe_id'        => 'required|exists:classes,id',
        ];
    }
}
