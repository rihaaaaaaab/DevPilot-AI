<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class UserResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id'     => $this->id,
            'name'   => $this->name,
            'email'  => $this->email,
            'avatar' => $this->avatar,
            'roles'  => $this->whenLoaded('roles', fn () => $this->getRoleNames()),
            // Champ pivot disponible quand chargé via project_user
            'role_on_project' => $this->when(
                isset($this->pivot?->role_on_project),
                $this->pivot?->role_on_project,
            ),
        ];
    }
}
