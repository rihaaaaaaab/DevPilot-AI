<?php

namespace App\Http\Requests\Task;

use App\Enums\TaskPriority;
use App\Enums\TaskStatus;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rules\Enum;

class StoreTaskRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()->can('create', \App\Models\Task::class);
    }

    public function rules(): array
    {
        return [
            'project_id'  => ['required', 'integer', 'exists:projects,id'],
            'assigned_to' => ['nullable', 'integer', 'exists:users,id'],
            'title'       => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string', 'max:10000'],
            'priority'    => ['required', new Enum(TaskPriority::class)],
            'status'      => ['required', new Enum(TaskStatus::class)],
            'due_date'    => ['nullable', 'date', 'after_or_equal:today'],
        ];
    }

    public function messages(): array
    {
        return [
            'project_id.required'  => 'Le projet est obligatoire.',
            'project_id.exists'    => 'Le projet sélectionné n\'existe pas.',
            'assigned_to.exists'   => 'L\'utilisateur assigné n\'existe pas.',
            'title.required'       => 'Le titre de la tâche est obligatoire.',
            'title.max'            => 'Le titre ne peut pas dépasser 255 caractères.',
            'description.max'      => 'La description ne peut pas dépasser 10 000 caractères.',
            'priority.required'    => 'La priorité est obligatoire.',
            'priority.Illuminate\Validation\Rules\Enum' => 'La priorité sélectionnée est invalide.',
            'status.required'      => 'Le statut est obligatoire.',
            'status.Illuminate\Validation\Rules\Enum'   => 'Le statut sélectionné est invalide.',
            'due_date.date'             => 'La date d\'échéance n\'est pas valide.',
            'due_date.after_or_equal'   => 'La date d\'échéance ne peut pas être dans le passé.',
        ];
    }
}
