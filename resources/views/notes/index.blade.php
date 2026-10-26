
@extends('layouts.app')

@section('title', 'My Notes - Offline Notes')

@section('content')
<div class="page-heading">
    <div>
        <span class="eyebrow">YOUR WORKSPACE</span>
        <h1>My Notes<span style="color: #ffb11f;">.</span></h1>
        <p>All your thoughts, organized in one place.</p>
    </div>

    <a href="{{ route('notes.create') }}" class="btn btn-primary">
        + Create Note
    </a>
</div>

@if ($notes->isEmpty())
    <div class="empty-state">
        <div class="empty-icon">📝</div>
        <h2>Your space is waiting</h2>
        <p>You haven't created any notes yet. Start by writing down an idea.</p>

        <a href="{{ route('notes.create') }}" class="btn btn-primary">
            Create Your First Note
        </a>
    </div>
@else
    <div class="notes-grid">
        @foreach ($notes as $note)
            <article class="note-card">
                <div style="display: flex; justify-content: space-between; gap: 12px;">
                    <span class="eyebrow">NOTE</span>
                    <span style="color: #9aa6ba; font-size: 12px;">
                        {{ $note->created_at->format('M d, Y') }}
                    </span>
                </div>

                <h3 style="margin-top: 15px;">
                    {{ $note->title }}
                </h3>

                <p class="note-content">
                    {{ \Illuminate\Support\Str::limit($note->content, 160) }}
                </p>

                <div class="note-actions">
                    <a href="{{ route('notes.show', $note) }}"
                       class="btn btn-primary">
                        View Note
                    </a>

                    <a href="{{ route('notes.edit', $note) }}"
                       class="btn btn-secondary">
                        Edit
                    </a>

                    <form action="{{ route('notes.destroy', $note) }}"
                          method="POST"
                          onsubmit="return confirm('Are you sure you want to delete this note?')">
                        @csrf
                        @method('DELETE')

                        <button type="submit" class="btn btn-danger">
                            Delete
                        </button>
                    </form>
                </div>
            </article>
        @endforeach
    </div>
@endif
@endsection
