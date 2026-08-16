<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class DocumentResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id'             => $this->id,
            'project_id'     => $this->project_id,
            'name'           => $this->name,
            'type' => [
                'value' => $this->type->value,
                'label' => $this->type->label(),
                'icon'  => $this->type->icon(),
            ],
            'file_path'      => $this->file_path,
            'url'            => $this->url,             // accessor du modèle
            'file_size'      => $this->file_size,
            'formatted_size' => $this->formatted_size,  // accessor du modèle
            'created_at'     => $this->created_at?->toDateTimeString(),
            // Relations
            'uploader' => new UserResource($this->whenLoaded('uploader')),
            'can' => [
                'delete' => $request->user()?->can('delete', $this->resource),
            ],
        ];
    }
}
