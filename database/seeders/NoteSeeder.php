<?php

namespace Database\Seeders;

use App\Models\Note;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class NoteSeeder extends Seeder
{
    /** php artisan db:seed --class=NoteSeeder   ->  demo@offlinenotes.test / password123 */
    public function run(): void
    {
        $user = User::firstOrCreate(
            ['email' => 'demo@offlinenotes.test'],
            ['name' => 'Demo User', 'password' => Hash::make('password123')]
        );

        if (Note::where('user_id', $user->id)->exists()) {
            return;
        }

        $samples = [
            ['Welcome to Offline Notes', 'Turn off your Wi-Fi and keep writing. Changes sync automatically when you are back online.', '#FEF3C7', true],
            ['ITM 112 Mobile Project', 'React Native (Expo) + Laravel Sanctum REST API.', '#DBEAFE', false],
            ['Shopping list', 'Notebook, charger, coffee', '#DCFCE7', false],
        ];

        foreach ($samples as [$title, $content, $color, $pinned]) {
            Note::create([
                'user_id' => $user->id,
                'title' => $title,
                'content' => $content,
                'color' => $color,
                'is_pinned' => $pinned,
            ]);
        }
    }
}
