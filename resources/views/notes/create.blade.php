
@extends('layouts.app')

@section('title', 'Create Note - Offline Notes')

@section('content')
<div style="max-width: 760px; margin: 0 auto;">
    <div style="margin-bottom: 24px;">
        <span class="eyebrow">A FRESH PAGE</span>
        <h1 style="font-size: 38px;">Create a Note<span style="color: #ffb11f;">.</span></h1>
        <p>Give your idea a title and write down what matters.</p>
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

        <form action="{{ route('notes.store') }}" method="POST">
            @csrf

            <div class="form-group">
                <label for="title">Note Title</label>
                <input
                    type="text"
                    id="title"
                    name="title"
                    value="{{ old('title') }}"
                    maxlength="255"
                    placeholder="e.g. Ideas for my next project"
                    required
                >
            </div>

            <div class="form-group">
                <label for="content">Your Thoughts</label>
                <textarea
                    id="content"
                    name="content"
                    rows="9"
                    placeholder="Start writing your thoughts here..."
                    required
                >{{ old('content') }}</textarea>
                <p style="font-size: 12px; margin-bottom: 0;">
                    Tip: Keep your ideas clear and organized.
                </p>
            </div>

            <div style="display: flex; flex-wrap: wrap; gap: 12px;">
                <button type="submit" class="btn btn-primary">
                    Save Note
                </button>

                <a href="{{ route('notes.index') }}" class="btn btn-secondary">
                    Cancel
                </a>
            </div>
        </form>
    </div>
</div>
@endsection
