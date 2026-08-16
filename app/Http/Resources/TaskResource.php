<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class TaskResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id'          => $this->id,
            'project_id'  => $this->project_id,
            'title'       => $this->title,
            'description' => $this->description,
            'status' => [
                'value' => $this->status->value,
                'label' => $this->status->label(),
                'color' => $this->status->color(),
            ],
            'priority' => [
                'value' => $this->priority->value,
                'label' => $this->priority->label(),
                'color' => $this->priority->color(),
            ],
            'due_date'   => $this->due_date?->toDateString(),
            'is_overdue' => $this->due_date
                && $this->due_date->isPast()
                && ! $this->status->isTerminal(),
            'created_at' => $this->created_at?->toDateTimeString(),
            'updated_at' => $this->updated_at?->toDateTimeString(),
            // Relations
            'assignee'        => new UserResource($this->whenLoaded('assignee')),
            'comments_count'  => $this->whenCounted('comments'),
            'comments'        => CommentResource::collection($this->whenLoaded('comments')),
        ];
    }
}
