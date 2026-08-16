<?php

namespace Database\Factories;

use App\Enums\AiGenerationType;
use App\Models\AiGeneration;
use App\Models\Project;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<AiGeneration>
 */
class AiGenerationFactory extends Factory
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
            'user_id' => User::factory(),
            'type' => AiGenerationType::CahierDesCharges,
            'input_prompt' => fake()->paragraph(),
            'output_content' => fake()->paragraphs(3, true),
        ];
    }
}
