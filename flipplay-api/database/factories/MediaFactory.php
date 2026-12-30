<?php

namespace Database\Factories;

use App\Models\Media;
use Illuminate\Database\Eloquent\Factories\Factory;

class MediaFactory extends Factory
{
    protected $model = Media::class;

    public function definition(): array
    {
        return [
            'title' => fake()->unique()->words(3, true),
            'type' => fake()->randomElement(Media::TYPES),
            'genre' => fake()->randomElement(['Aksi', 'Romansa', 'Fantasi', 'Komedi', 'Isekai', 'Horor']),
            'aura' => fake()->randomElement(Media::AURAS),
            'total' => fake()->numberBetween(12, 200),
            'synopsis' => fake()->sentence(18),
            'rating' => fake()->randomFloat(1, 6, 9.5),
        ];
    }
}
