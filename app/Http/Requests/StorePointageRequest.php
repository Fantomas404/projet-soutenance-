<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StorePointageRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'etudiant_id' => 'required|exists:etudiants,id',
            'seance_id'   => 'required|exists:seances,id',
            'type'        => 'required|in:DEBUT_COURS,FIN_COURS',
        ];
    }
}
