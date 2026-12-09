<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreCoursRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'intitule'       => 'required|string|max:200',
            'volume_horaire' => 'required|integer|min:1',
            'coefficient'    => 'required|numeric|min:0.5',
        ];
    }
}
