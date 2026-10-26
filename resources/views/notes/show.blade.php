
@extends('layouts.app')

@section('title', 'View Note - Offline Notes')

@section('content')
<div style="max-width: 850px; margin: 0 auto;">
    <div style="margin-bottom: 24px;">
        <span class="eyebrow">YOUR PERSONAL LIBRARY</span>
        <h1 style="font-size: 38px;">Note Details<span style="color: #ffb11f;">.</span></h1>
        <p>Take a moment to review your saved thoughts.</p>
    </div>

    <article class="card">
        <div style="display: flex; justify-content: space-between; align-items: center; gap: 12px; flex-wrap: wrap; margin-bottom: 20px;">
            <span class="eyebrow">SAVED NOTE</span>
            <span style="color: #77839a; font-size: 13px;">
                {{ $note->created_at->format('F d, Y') }}
            </span>
        </div>

        <h2 style="font-size: 30px; overflow-wrap: anywhere;">
            {{ $note->title }}
        </h2>

        <hr style="border: 0; border-top: 1px solid #e5eaf3; margin: 24px 0;">

        <div class="note-content" style="font-size: 16px; line-height: 1.9;">
            {{ $note->content }}
        </div>

        <div style="display: flex; flex-wrap: wrap; gap: 12px; margin-top: 32px;">
            <a href="{{ route('notes.edit', $note) }}" class="btn btn-primary">
                Edit Note
            </a>

            <a href="{{ route('notes.index') }}" class="btn btn-secondary">
                Back to My Notes
            </a>
        </div>
    </article>
</div>
@endsection
