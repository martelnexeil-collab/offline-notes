
@extends('layouts.app')

@section('title', 'Home - Offline Notes')

@section('content')
<section class="hero">
    <div class="hero-content">
        <span class="eyebrow">YOUR PERSONAL WORKSPACE</span>

        <h1>
            Your ideas.<br>
            <span class="accent">Your space.</span>
        </h1>

        <p>
            Welcome to Offline Notes, a simple and organized place to
            write down your thoughts, save important information, and
            keep your ideas close at hand.
        </p>

        <div style="display: flex; flex-wrap: wrap; gap: 12px;">
            <a href="{{ route('notes.create') }}" class="btn btn-primary">
                + Create Your First Note
            </a>

            <a href="{{ route('notes.index') }}" class="btn btn-secondary">
                Explore My Notes
            </a>
        </div>
    </div>
</section>

<section style="margin-top: 30px;">
    <div class="notes-grid">
        <div class="card">
            <div style="font-size: 30px; margin-bottom: 12px;">📝</div>
            <h3>Capture Your Ideas</h3>
            <p>
                Write down thoughts, reminders, and important information
                whenever inspiration strikes.
            </p>
        </div>

        <div class="card">
            <div style="font-size: 30px; margin-bottom: 12px;">🔒</div>
            <h3>Keep Things Organized</h3>
            <p>
                View, edit, and delete your notes through one simple,
                easy-to-use workspace.
            </p>
        </div>
    </div>
</section>
@endsection
