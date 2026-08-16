<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Support\Str;

class ActivityLogResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id'          => $this->id,
            'event'       => $this->event,
            'description' => $this->description,
            'subject_type' => $this->subject_type
                ? Str::of($this->subject_type)->classBasename()->headline()->toString()
                : null,
            'subject_id' => $this->subject_id,
            'subject_exists' => $this->subject !== null,
            'properties' => [
                'attributes' => $this->attribute_changes?->get('attributes'),
                'old'        => $this->attribute_changes?->get('old'),
            ],
            'created_at' => $this->created_at?->toDateTimeString(),
            'causer'     => new UserResource($this->whenLoaded('causer')),
        ];
    }
}
