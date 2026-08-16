<?php

namespace App\Http\Requests\Project;

use App\Enums\ProjectPriority;
use App\Enums\ProjectStatus;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rules\Enum;

class UpdateProjectRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()->can('update', $this->route('project'));
    }

    public function rules(): array
    {
        return [
            'client_id'   => ['sometimes', 'required', 'integer', 'exists:clients,id'],
            'name'        => ['sometimes', 'required', 'string', 'max:255'],
            'description' => ['nullable', 'string', 'max:10000'],
            'status'      => ['sometimes', 'required', new Enum(ProjectStatus::class)],
            'priority'    => ['sometimes', 'required', new Enum(ProjectPriority::class)],
            'budget'      => ['sometimes', 'required', 'numeric', 'min:0', 'max:999999999999999.99'],
            'start_date'  => ['nullable', 'date'],
            'end_date'    => ['nullable', 'date', 'after_or_equal:start_date'],
            'progress'    => ['nullable', 'integer', 'min:0', 'max:100'],
            'user_ids'    => ['nullable', 'array'],
            'user_ids.*'  => ['integer', 'exists:users,id'],
        ];
    }

    public function messages(): array
    {
        return [
            'client_id.required'      => 'Le client est obligatoire.',
            'client_id.exists'        => 'Le client sélectionné n\'existe pas.',
            'name.required'           => 'Le nom du projet est obligatoire.',
            'name.max'                => 'Le nom du projet ne peut pas dépasser 255 caractères.',
            'description.max'         => 'La description ne peut pas dépasser 10 000 caractères.',
            'status.required'         => 'Le statut est obligatoire.',
            'status.Illuminate\Validation\Rules\Enum' => 'Le statut sélectionné est invalide.',
            'priority.required'       => 'La priorité est obligatoire.',
            'priority.Illuminate\Validation\Rules\Enum' => 'La priorité sélectionnée est invalide.',
            'budget.required'         => 'Le budget est obligatoire.',
            'budget.numeric'          => 'Le budget doit être un nombre.',
            'budget.min'              => 'Le budget ne peut pas être négatif.',
            'start_date.date'         => 'La date de début n\'est pas valide.',
            'end_date.date'           => 'La date de fin n\'est pas valide.',
            'end_date.after_or_equal' => 'La date de fin doit être égale ou postérieure à la date de début.',
            'progress.integer'        => 'La progression doit être un entier.',
            'progress.min'            => 'La progression ne peut pas être inférieure à 0.',
            'progress.max'            => 'La progression ne peut pas dépasser 100.',
            'user_ids.array'          => 'Les membres doivent être fournis sous forme de liste.',
            'user_ids.*.exists'       => 'Un ou plusieurs membres sélectionnés n\'existent pas.',
        ];
    }
}
