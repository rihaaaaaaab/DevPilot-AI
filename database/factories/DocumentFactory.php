<?php

namespace Database\Factories;

use App\Enums\DocumentType;
use App\Models\Document;
use App\Models\Project;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Document>
 */
class DocumentFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'project_id' => Project::factory(),
            'uploaded_by' => User::factory(),
            'name' => fake()->words(3, true),
            'type' => DocumentType::Autre,
            'file_path' => 'documents/1/'.fake()->uuid().'.pdf',
            'file_size' => fake()->numberBetween(1024, 5_000_000),
        ];
    }
}
