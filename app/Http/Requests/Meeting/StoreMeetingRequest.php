<?php

namespace App\Http\Requests\Meeting;

use Illuminate\Foundation\Http\FormRequest;

class StoreMeetingRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()->can('create', \App\Models\Meeting::class);
    }

    public function rules(): array
    {
        return [
            'project_id'   => ['required', 'integer', 'exists:projects,id'],
            'subject'      => ['required', 'string', 'max:255'],
            'meeting_date' => ['required', 'date', 'after_or_equal:today'],
            'notes'        => ['nullable', 'string', 'max:10000'],
            'decisions'    => ['nullable', 'string', 'max:10000'],
            // Participants optionnels à la création
            'attendee_ids'   => ['nullable', 'array'],
            'attendee_ids.*' => ['integer', 'exists:users,id'],
        ];
    }

    public function messages(): array
    {
        return [
            'project_id.required'        => 'Le projet est obligatoire.',
            'project_id.exists'          => 'Le projet sélectionné n\'existe pas.',
            'subject.required'           => 'L\'objet de la réunion est obligatoire.',
            'subject.max'                => 'L\'objet ne peut pas dépasser 255 caractères.',
            'meeting_date.required'      => 'La date de la réunion est obligatoire.',
            'meeting_date.date'          => 'La date de la réunion n\'est pas valide.',
            'meeting_date.after_or_equal' => 'La date de la réunion ne peut pas être dans le passé.',
            'notes.max'                  => 'Les notes ne peuvent pas dépasser 10 000 caractères.',
            'decisions.max'              => 'Les décisions ne peuvent pas dépasser 10 000 caractères.',
            'attendee_ids.array'         => 'Les participants doivent être fournis sous forme de liste.',
            'attendee_ids.*.exists'      => 'Un ou plusieurs participants sélectionnés n\'existent pas.',
        ];
    }
}
