
@extends('layouts.app')

@section('title', 'About - Offline Notes')

@section('content')
<div class="hero">
    <span class="eyebrow">ABOUT THIS PROJECT</span>

    <h1>
        Simple by design.<br>
        <span style="color: #ffb11f;">Useful every day.</span>
    </h1>

    <p>
        Offline Notes is a simple note-taking application built with Laravel.
        It helps you create, view, edit, and delete notes using a clean,
        easy-to-use interface.
    </p>

    <div class="hero-actions">
        <a href="{{ route('notes.index') }}" class="btn btn-primary">
            Explore My Notes
        </a>

        <a href="{{ url('/') }}" class="btn btn-secondary">
            Back to Home
        </a>
    </div>
</div>

<div class="features-grid">
    <div class="card">
        <div class="feature-icon">✍️</div>
        <h3>Easy Note Taking</h3>
        <p>
            Create notes with a title and content, then review them whenever
            you need them.
        </p>
    </div>

    <div class="card">
        <div class="feature-icon">💾</div>
        <h3>Local Storage</h3>
        <p>
            Notes are stored in a local SQLite database, allowing the
            application to work without an internet connection when the
            local Laravel server is running.
        </p>
    </div>

    <div class="card">
        <div class="feature-icon">⚙️</div>
        <h3>Built with Laravel</h3>
        <p>
            This project demonstrates Laravel routes, controllers, Blade
            views, models, and database operations.
        </p>
    </div>
</div>
@endsection
