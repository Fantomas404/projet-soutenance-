<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreSeanceRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Les champs <input type="time"> envoient "08:00" ; la base renvoie "08:00:00".
     * On ramène tout au format H:i avant validation.
     */
    protected function prepareForValidation(): void
    {
        foreach (['heure_debut', 'heure_fin'] as $champ) {
            $v = $this->input($champ);
            if (is_string($v) && preg_match('/^\d{2}:\d{2}:\d{2}$/', $v)) {
                $this->merge([$champ => substr($v, 0, 5)]);
            }
        }
    }

    public function rules(): array
    {
        $edition = $this->isMethod('put') || $this->isMethod('patch');
        $requis  = $edition ? 'sometimes' : 'required';

        return [
            'date'               => "$requis|date",
            'heure_debut'        => "$requis|date_format:H:i",
            'heure_fin'          => 'nullable|date_format:H:i|after:heure_debut',
            'salle'              => 'nullable|string|max:50',
            // L'emploi du temps peut être déduit de la classe (création depuis l'espace professeur)
            'emploi_du_temps_id' => ($edition ? 'sometimes' : 'required_without:classe_id') . '|nullable|exists:emplois_du_temps,id',
            'classe_id'          => 'nullable|exists:classes,id',
            'cours_id'           => "$requis|exists:cours,id",
            'professeur_id'      => "$requis|exists:professeurs,id",
        ];
    }

    public function messages(): array
    {
        return [
            'heure_fin.after'                     => "L'heure de fin doit être après l'heure de début.",
            'emploi_du_temps_id.required_without' => "Choisissez un emploi du temps (ou une classe).",
        ];
    }
}
