<?php

namespace Database\Seeders;

use App\Models\Category;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class CategorySeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $categories = [
            ['name' => 'Rock',       'slug' => 'rock'],
            ['name' => 'Rap',        'slug' => 'rap'],
            ['name' => 'Jazz',       'slug' => 'jazz'],
            ['name' => 'Hip-Hop',    'slug' => 'hip-hop'],
            ['name' => 'Classical',  'slug' => 'classical'],
            ['name' => 'Electronic', 'slug' => 'electronic'],
            ['name' => 'Pop',        'slug' => 'pop']
        ];

        foreach ($categories as $data) {
            Category::updateOrCreate(
                ['slug' => $data['slug']],
                $data,
            );
        }

        $this->command->info('Categories seeded: ' . count($categories));
    }
}
