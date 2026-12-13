<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\NoteResource;
use App\Models\Note;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

/**
 * Notes CRUD. Every query is scoped to the authenticated user,
 * so a user can never read or change another user's notes (404).
 * Author: Adrian Carl Castro
 */
class NoteController extends Controller
{
    /** GET /api/notes?search=keyword */
    public function index(Request $request): AnonymousResourceCollection
    {
        $search = trim((string) $request->query('search', ''));

        $notes = Note::where('user_id', $request->user()->id)
            ->when($search !== '', function ($query) use ($search) {
                $query->where(function ($q) use ($search) {
                    $q->where('title', 'like', "%{$search}%")
                      ->orWhere('content', 'like', "%{$search}%");
                });
            })
            ->orderByDesc('is_pinned')
            ->orderByDesc('updated_at')
            ->get();

        return NoteResource::collection($notes);
    }

    /**
     * POST /api/notes
     * If "client_id" already exists for this user the note is updated instead of
     * duplicated (200). This makes the mobile offline-sync queue safe to retry.
     */
    public function store(Request $request): JsonResponse
    {
        $data = $this->normalize($request->validate($this->rules()));
        $userId = $request->user()->id;
        $clientId = $data['client_id'] ?? null;
        unset($data['client_id']);

        if ($clientId) {
            $note = Note::updateOrCreate(['user_id' => $userId, 'client_id' => $clientId], $data);
            $created = $note->wasRecentlyCreated;
        } else {
            $note = Note::create($data + ['user_id' => $userId]);
            $created = true;
        }

        return (new NoteResource($note))->response()->setStatusCode($created ? 201 : 200);
    }

    /** GET /api/notes/{id} */
    public function show(Request $request, string $id): NoteResource
    {
        return new NoteResource($this->findOwned($request, $id));
    }

    /** PUT|PATCH /api/notes/{id} */
    public function update(Request $request, string $id): NoteResource
    {
        $note = $this->findOwned($request, $id);
        $data = $this->normalize($request->validate($this->rules(true)));
        unset($data['client_id']); // never change the sync identity

        $note->update($data);

        return new NoteResource($note->fresh());
    }

    /** DELETE /api/notes/{id} */
    public function destroy(Request $request, string $id): JsonResponse
    {
        $this->findOwned($request, $id)->delete();

        return response()->json(['message' => 'Note deleted.']);
    }

    private function findOwned(Request $request, string $id): Note
    {
        return Note::where('user_id', $request->user()->id)->findOrFail($id);
    }

    private function rules(bool $update = false): array
    {
        return [
            'client_id' => ['nullable', 'uuid'],
            'title' => $update
                ? ['sometimes', 'required', 'string', 'max:150']
                : ['required', 'string', 'max:150'],
            'content' => ['nullable', 'string', 'max:10000'],
            'color' => ['sometimes', 'nullable', 'regex:/^#[0-9A-Fa-f]{6}$/'],
            'is_pinned' => ['sometimes', 'nullable', 'boolean'],
        ];
    }

    private function normalize(array $data): array
    {
        if (array_key_exists('is_pinned', $data)) {
            $data['is_pinned'] = (bool) $data['is_pinned'];
        }
        if (array_key_exists('color', $data) && empty($data['color'])) {
            $data['color'] = '#FFFFFF';
        }

        return $data;
    }
}
