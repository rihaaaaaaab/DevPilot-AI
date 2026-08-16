<?php

namespace App\Http\Requests\Document;

use App\Enums\DocumentType;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rules\Enum;

class StoreDocumentRequest extends FormRequest
{
    /**
     * Taille maximale autorisée : 10 Mo en kilo-octets (règle Laravel).
     */
    private const MAX_FILE_SIZE_KB = 10 * 1024; // 10 240 Ko

    public function authorize(): bool
    {
        return $this->user()->can('create', \App\Models\Document::class);
    }

    public function rules(): array
    {
        return [
            'project_id' => ['required', 'integer', 'exists:projects,id'],
            'name'       => ['required', 'string', 'max:255'],
            'type'       => ['required', new Enum(DocumentType::class)],
            'file'       => [
                'required',
                'file',
                'mimes:pdf,jpg,jpeg,png,doc,docx',
                'max:' . self::MAX_FILE_SIZE_KB,
            ],
        ];
    }

    public function messages(): array
    {
        return [
            'project_id.required' => 'Le projet est obligatoire.',
            'project_id.exists'   => 'Le projet sélectionné n\'existe pas.',
            'name.required'       => 'Le nom du document est obligatoire.',
            'name.max'            => 'Le nom du document ne peut pas dépasser 255 caractères.',
            'type.required'       => 'Le type de document est obligatoire.',
            'type.Illuminate\Validation\Rules\Enum' => 'Le type de document sélectionné est invalide.',
            'file.required'       => 'Le fichier est obligatoire.',
            'file.file'           => 'L\'élément envoyé n\'est pas un fichier valide.',
            'file.mimes'          => 'Le fichier doit être au format PDF, JPG, JPEG, PNG, DOC ou DOCX.',
            'file.max'            => 'Le fichier ne peut pas dépasser 10 Mo.',
        ];
    }

    /**
     * Retourne la taille du fichier uploadé en octets, pour le stocker en base.
     */
    public function fileSizeInBytes(): ?int
    {
        return $this->file('file')?->getSize();
    }
}
