<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreNotificationRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'titre'         => 'nullable|string|max:150',
            'message'       => 'required|string',
            'canal'         => 'required|in:interne,email',
            'utilisateur_id'=> 'required|exists:utilisateurs,id',
        ];
    }
}
