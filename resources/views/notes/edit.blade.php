
@extends('layouts.app')

@section('title', 'Edit Note - Offline Notes')

@section('content')
<div style="max-width: 760px; margin: 0 auto;">
    <div style="margin-bottom: 24px;">
        <span class="eyebrow">REFINE YOUR THOUGHTS</span>
        <h1 style="font-size: 38px;">Edit Note<span style="color: #ffb11f;">.</span></h1>
        <p>Make changes to your note and save your updates.</p>
    </div>

    <div class="card">
        @if ($errors->any())
            <div class="alert-error">
                <strong>Please check the following:</strong>
                <ul>
                    @foreach ($errors->all() as $error)
                        <li>{{ $error }}</li>
                    @endforeach
                </ul>
            </div>
        @endif

        <form action="{{ route('notes.update', $note) }}" method="POST">
            @csrf
            @method('PUT')

            <div class="form-group">
                <label for="title">Note Title</label>
                <input
                    type="text"
                    id="title"
                    name="title"
                    value="{{ old('title', $note->title) }}"
                    maxlength="255"
                    placeholder="Enter your note title"
                    required
                >
            </div>

            <div class="form-group">
                <label for="content">Your Thoughts</label>
                <textarea
                    id="content"
                    name="content"
                    rows="9"
                    placeholder="Write your thoughts here..."
                    required
                >{{ old('content', $note->content) }}</textarea>
            </div>

            <div style="display: flex; flex-wrap: wrap; gap: 12px;">
                <button type="submit" class="btn btn-primary">
                    Update Note
                </button>

                <a href="{{ route('notes.index') }}" class="btn btn-secondary">
                    Cancel
                </a>
            </div>
        </form>
    </div>
</div>
@endsection
