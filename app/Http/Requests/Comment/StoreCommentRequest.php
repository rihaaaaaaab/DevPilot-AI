<?php

namespace App\Http\Requests\Comment;

use Illuminate\Foundation\Http\FormRequest;

class StoreCommentRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()->can('create', \App\Models\Comment::class);
    }

    public function rules(): array
    {
        return [
            'task_id' => ['required', 'integer', 'exists:tasks,id'],
            'content' => ['required', 'string', 'min:1', 'max:10000'],
        ];
    }

    public function messages(): array
    {
        return [
            'task_id.required' => 'La tâche associée est obligatoire.',
            'task_id.exists'   => 'La tâche sélectionnée n\'existe pas.',
            'content.required' => 'Le contenu du commentaire est obligatoire.',
            'content.min'      => 'Le commentaire ne peut pas être vide.',
            'content.max'      => 'Le commentaire ne peut pas dépasser 10 000 caractères.',
        ];
    }
}
