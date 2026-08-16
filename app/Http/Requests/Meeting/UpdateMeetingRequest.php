<?php

namespace App\Http\Requests\Meeting;

use Illuminate\Foundation\Http\FormRequest;

class UpdateMeetingRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()->can('update', $this->route('meeting'));
    }

    public function rules(): array
    {
        return [
            'project_id'   => ['sometimes', 'required', 'integer', 'exists:projects,id'],
            'subject'      => ['sometimes', 'required', 'string', 'max:255'],
            // À la mise à jour, on autorise aussi les dates passées (réunion déjà tenue)
            'meeting_date' => ['sometimes', 'required', 'date'],
            'notes'        => ['nullable', 'string', 'max:10000'],
            'decisions'    => ['nullable', 'string', 'max:10000'],
        ];
    }

    public function messages(): array
    {
        return [
            'project_id.required'   => 'Le projet est obligatoire.',
            'project_id.exists'     => 'Le projet sélectionné n\'existe pas.',
            'subject.required'      => 'L\'objet de la réunion est obligatoire.',
            'subject.max'           => 'L\'objet ne peut pas dépasser 255 caractères.',
            'meeting_date.required' => 'La date de la réunion est obligatoire.',
            'meeting_date.date'     => 'La date de la réunion n\'est pas valide.',
            'notes.max'             => 'Les notes ne peuvent pas dépasser 10 000 caractères.',
            'decisions.max'         => 'Les décisions ne peuvent pas dépasser 10 000 caractères.',
        ];
    }
}
