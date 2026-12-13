<?php

namespace Tests\Feature;

use App\Models\Note;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Str;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class NoteApiTest extends TestCase
{
    use RefreshDatabase;

    private function signIn(): User
    {
        $user = User::factory()->create();
        Sanctum::actingAs($user);

        return $user;
    }

    public function test_notes_require_authentication(): void
    {
        $this->getJson('/api/notes')->assertUnauthorized();
    }

    public function test_user_can_create_and_list_notes(): void
    {
        $this->signIn();

        $this->postJson('/api/notes', ['title' => 'First', 'content' => 'Hello'])
            ->assertCreated()
            ->assertJsonPath('data.title', 'First');

        $this->getJson('/api/notes')
            ->assertOk()
            ->assertJsonCount(1, 'data');
    }

    public function test_create_validates_title(): void
    {
        $this->signIn();

        $this->postJson('/api/notes', ['title' => ''])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['title']);
    }

    public function test_user_can_update_a_note(): void
    {
        $user = $this->signIn();
        $note = Note::create(['user_id' => $user->id, 'title' => 'Old']);

        $this->putJson("/api/notes/{$note->id}", ['title' => 'New', 'is_pinned' => true])
            ->assertOk()
            ->assertJsonPath('data.title', 'New')
            ->assertJsonPath('data.is_pinned', true);
    }

    public function test_user_can_delete_a_note(): void
    {
        $user = $this->signIn();
        $note = Note::create(['user_id' => $user->id, 'title' => 'Bye']);

        $this->deleteJson("/api/notes/{$note->id}")->assertOk();
        $this->assertDatabaseMissing('notes', ['id' => $note->id]);
    }

    public function test_user_cannot_access_other_users_notes(): void
    {
        $other = User::factory()->create();
        $note = Note::create(['user_id' => $other->id, 'title' => 'Secret']);

        $this->signIn();

        $this->getJson("/api/notes/{$note->id}")->assertNotFound();
        $this->putJson("/api/notes/{$note->id}", ['title' => 'Hack'])->assertNotFound();
        $this->deleteJson("/api/notes/{$note->id}")->assertNotFound();
    }

    public function test_offline_create_with_same_client_id_is_idempotent(): void
    {
        $this->signIn();
        $clientId = (string) Str::uuid();

        $this->postJson('/api/notes', ['client_id' => $clientId, 'title' => 'Offline'])->assertCreated();
        $this->postJson('/api/notes', ['client_id' => $clientId, 'title' => 'Offline v2'])->assertOk();

        $this->assertDatabaseCount('notes', 1);
        $this->assertDatabaseHas('notes', ['client_id' => $clientId, 'title' => 'Offline v2']);
    }
}
