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
            'message'       => 'required|string',
            'canal'         => 'required|in:email,sms,push,interne',
            'utilisateur_id'=> 'required|exists:utilisateurs,id',
        ];
    }
}
