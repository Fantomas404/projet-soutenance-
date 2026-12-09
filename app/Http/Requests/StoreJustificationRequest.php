<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreJustificationRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'motif'       => 'required|string|max:500',
            'piece_jointe'=> 'nullable|file|mimes:pdf,jpg,jpeg,png|max:5120',
            'absence_id'  => 'required|exists:absences,id|unique:justifications,absence_id',
        ];
    }

    public function messages(): array
    {
        return [
            'absence_id.unique' => 'Cette absence a déjà une justification.',
        ];
    }
}
