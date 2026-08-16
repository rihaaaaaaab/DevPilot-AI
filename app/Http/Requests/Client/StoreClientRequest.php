<?php

namespace App\Http\Requests\Client;

use Illuminate\Foundation\Http\FormRequest;

class StoreClientRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()->can('create', \App\Models\Client::class);
    }

    public function rules(): array
    {
        return [
            'company_name' => ['required', 'string', 'max:255'],
            'contact_name' => ['required', 'string', 'max:255'],
            'email'        => ['required', 'email:rfc,dns', 'max:255', 'unique:clients,email'],
            'phone'        => ['nullable', 'string', 'max:50'],
            'address'      => ['nullable', 'string', 'max:1000'],
            'description'  => ['nullable', 'string', 'max:5000'],
        ];
    }

    public function messages(): array
    {
        return [
            'company_name.required' => 'Le nom de l\'entreprise est obligatoire.',
            'company_name.max'      => 'Le nom de l\'entreprise ne peut pas dépasser 255 caractères.',
            'contact_name.required' => 'Le nom du contact est obligatoire.',
            'contact_name.max'      => 'Le nom du contact ne peut pas dépasser 255 caractères.',
            'email.required'        => 'L\'adresse e-mail est obligatoire.',
            'email.email'           => 'L\'adresse e-mail n\'est pas valide.',
            'email.max'             => 'L\'adresse e-mail ne peut pas dépasser 255 caractères.',
            'email.unique'          => 'Cette adresse e-mail est déjà utilisée par un autre client.',
            'phone.max'             => 'Le numéro de téléphone ne peut pas dépasser 50 caractères.',
            'address.max'           => 'L\'adresse ne peut pas dépasser 1000 caractères.',
            'description.max'       => 'La description ne peut pas dépasser 5000 caractères.',
        ];
    }
}
