
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>@yield('title', 'Offline Notes | Your Space to Think')</title>

    <style>
        :root {
            --blue: #416fbd;
            --blue-dark: #2e5596;
            --orange: #ffb11f;
            --background: #f3f6fc;
            --white: #ffffff;
            --text: #25324a;
            --muted: #77839a;
            --border: #e5eaf3;
            --shadow: 0 12px 35px rgba(35, 61, 105, 0.08);
        }

        * {
            box-sizing: border-box;
        }

        body {
            margin: 0;
            font-family: "Segoe UI", Arial, sans-serif;
            color: var(--text);
            background:
                radial-gradient(circle at 90% 5%, #e4edff 0, transparent 25%),
                var(--background);
            line-height: 1.6;
        }

        a {
            color: var(--blue);
            text-decoration: none;
        }

        a:hover {
            color: var(--blue-dark);
        }

        .navbar {
            background: rgba(255, 255, 255, 0.96);
            border-bottom: 1px solid var(--border);
            position: sticky;
            top: 0;
            z-index: 10;
        }

        .nav-inner {
            max-width: 1160px;
            margin: auto;
            min-height: 78px;
            padding: 14px 24px;
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 20px;
        }

        .brand {
            color: var(--text);
            font-size: 21px;
            font-weight: 800;
            letter-spacing: -0.7px;
            white-space: nowrap;
        }

        .brand span {
            color: var(--blue);
        }

        .nav-links {
            display: flex;
            align-items: center;
            gap: 28px;
        }

        .nav-links a {
            color: #657087;
            font-size: 14px;
            font-weight: 600;
        }

        .nav-links a:hover,
        .nav-links a.active {
            color: var(--blue);
        }

        .container {
            width: min(100% - 40px, 1080px);
            margin: 42px auto 70px;
        }

        .hero {
            position: relative;
            overflow: hidden;
            background: var(--white);
            border: 1px solid #edf0f7;
            border-radius: 24px;
            padding: 64px;
            box-shadow: var(--shadow);
        }

        .hero::after {
            content: "";
            position: absolute;
            width: 280px;
            height: 280px;
            border-radius: 50%;
            background: #eaf1ff;
            right: -65px;
            top: 45px;
            z-index: 0;
        }

        .hero-content {
            position: relative;
            z-index: 1;
            max-width: 650px;
        }

        .eyebrow {
            color: var(--blue);
            font-size: 12px;
            font-weight: 800;
            letter-spacing: 2px;
            text-transform: uppercase;
        }

        h1 {
            margin: 12px 0 16px;
            font-size: clamp(32px, 5vw, 52px);
            line-height: 1.13;
            letter-spacing: -1.7px;
        }

        h1 .accent {
            color: var(--orange);
        }

        h2 {
            margin-top: 0;
            font-size: 25px;
            letter-spacing: -0.5px;
        }

        h3 {
            margin-top: 0;
        }

        p {
            color: var(--muted);
        }

        .hero p {
            max-width: 540px;
            font-size: 16px;
            margin-bottom: 28px;
        }

        .btn {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            gap: 8px;
            padding: 11px 20px;
            border: 1px solid transparent;
            border-radius: 8px;
            font-family: inherit;
            font-size: 14px;
            font-weight: 700;
            cursor: pointer;
            transition: 0.2s ease;
        }

        .btn-primary {
            color: white;
            background: var(--blue);
            box-shadow: 0 5px 12px rgba(65, 111, 189, 0.18);
        }

        .btn-primary:hover {
            color: white;
            background: var(--blue-dark);
            transform: translateY(-1px);
        }

        .btn-secondary {
            color: var(--blue);
            background: white;
            border-color: #b8cbed;
        }

        .btn-secondary:hover {
            background: #f3f7ff;
        }

        .btn-danger {
            color: #c24141;
            background: #fff0f0;
            border-color: #ffdddd;
        }

        .btn-danger:hover {
            background: #ffe4e4;
        }

        .card {
            background: var(--white);
            border: 1px solid var(--border);
            border-radius: 16px;
            padding: 26px;
            box-shadow: var(--shadow);
        }

        .page-heading {
            display: flex;
            justify-content: space-between;
            align-items: center;
            gap: 20px;
            margin-bottom: 26px;
        }

        .page-heading h1 {
            font-size: 34px;
            margin: 5px 0;
        }

        .page-heading p {
            margin: 0;
        }

        .notes-grid {
            display: grid;
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 20px;
        }

        .note-card {
            background: white;
            border: 1px solid var(--border);
            border-radius: 16px;
            padding: 24px;
            box-shadow: var(--shadow);
            overflow-wrap: anywhere;
        }

        .note-card h3 {
            margin-bottom: 8px;
        }

        .note-content {
            white-space: pre-wrap;
            overflow-wrap: anywhere;
        }

        .note-actions {
            display: flex;
            align-items: center;
            flex-wrap: wrap;
            gap: 10px;
            margin-top: 20px;
        }

        .note-actions form {
            margin: 0;
        }

        .form-group {
            margin-bottom: 22px;
        }

        label {
            display: block;
            margin-bottom: 8px;
            font-size: 14px;
            font-weight: 700;
        }

        input,
        textarea {
            width: 100%;
            padding: 13px 14px;
            border: 1px solid #dce3ef;
            border-radius: 9px;
            background: #fbfcff;
            color: var(--text);
            font: inherit;
            outline: none;
            transition: border-color 0.2s, box-shadow 0.2s;
        }

        input:focus,
        textarea:focus {
            border-color: var(--blue);
            box-shadow: 0 0 0 3px rgba(65, 111, 189, 0.12);
        }

        textarea {
            resize: vertical;
        }

        .alert-success {
            margin-bottom: 20px;
            padding: 13px 16px;
            border: 1px solid #bce8ce;
            border-radius: 9px;
            background: #edfff4;
            color: #197342;
        }

        .alert-error {
            margin-bottom: 20px;
            padding: 13px 16px;
            border-radius: 9px;
            background: #fff0f0;
            color: #b42323;
        }

        .empty-state {
            grid-column: 1 / -1;
            padding: 55px 25px;
            text-align: center;
            background: white;
            border: 1px dashed #cbd6e8;
            border-radius: 16px;
        }

        .empty-icon {
            font-size: 40px;
        }

        .footer {
            padding: 24px;
            border-top: 1px solid var(--border);
            color: var(--muted);
            font-size: 13px;
            text-align: center;
        }

        @media (max-width: 700px) {
            .nav-inner {
                flex-direction: column;
                gap: 12px;
            }

            .nav-links {
                justify-content: center;
                flex-wrap: wrap;
                gap: 12px 20px;
            }

            .container {
                width: min(100% - 24px, 1080px);
                margin-top: 24px;
            }

            .hero {
                padding: 35px 25px;
            }

            .hero::after {
                width: 150px;
                height: 150px;
                right: -70px;
                top: 15px;
            }

            .notes-grid {
                grid-template-columns: 1fr;
            }

            .page-heading {
                align-items: flex-start;
                flex-direction: column;
            }

            .card {
                padding: 20px;
            }
        }
    </style>
</head>
<body>
    <header class="navbar">
        <nav class="nav-inner">
            <a class="brand" href="{{ url('/') }}">Offline<span>Notes.</span></a>

            <div class="nav-links">
                <a href="{{ url('/') }}">Home</a>
                <a href="{{ route('notes.index') }}">My Notes</a>
                <a href="{{ url('/about') }}">About</a>
                <a class="btn btn-primary" href="{{ route('notes.create') }}">
                    + Create Note
                </a>
            </div>
        </nav>
    </header>

    <main class="container">
        @if (session('success'))
            <div class="alert-success">
                {{ session('success') }}
            </div>
        @endif

        @yield('content')
    </main>

    <footer class="footer">
        Offline Notes &copy; {{ date('Y') }} · Your space to think and create.
    </footer>
</body>
</html>
