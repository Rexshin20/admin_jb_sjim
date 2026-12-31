<!doctype html>
<html lang="id">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="robots" content="noindex, nofollow">
    <meta name="csrf-token" content="{{ csrf_token() }}">
    <title>Masuk Admin | Sjim</title>
    <link rel="icon" type="image/png" href="{{ asset('assets/admin/logo.png') }}">
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="{{ asset('assets/admin/tailadmin.css') }}">
</head>
<body class="ta-body">

<div class="ta-login-wrap">
    <div class="ta-login-inner">
        <div class="ta-login-card">
            <div class="ta-login-logo">
                <span class="ta-login-mark"><img src="{{ asset('assets/admin/logo.png') }}" alt="Sjim" width="28" height="34"></span>
            </div>

            <h1 class="ta-login-title">SJIM Admin</h1>
            <p class="ta-login-sub">Masuk untuk melanjutkan.</p>

            <form method="POST" action="{{ route('login.attempt') }}" class="ta-login-form" autocomplete="off">
                @csrf

                <div class="ta-field">
                    <label for="email">Email admin</label>
                    <input id="email" class="ta-input" name="email" type="email" value="{{ old('email') }}" placeholder="admin@sjim.local"
                           autocomplete="username" required autofocus>
                </div>

                <div class="ta-field">
                    <label for="password">Kata sandi</label>
                    <input id="password" class="ta-input" name="password" type="password" placeholder="Masukkan kata sandi"
                           autocomplete="current-password" required>
                </div>

                <label class="ta-check-row">
                    <input type="checkbox" name="remember" value="1">
                    Ingat saya di perangkat ini
                </label>

                @if ($errors->any())
                    <div class="ta-alert">{{ $errors->first() }}</div>
                @endif

                <button type="submit" class="ta-login-btn">Masuk</button>
            </form>
        </div>

        <p class="ta-login-foot">© {{ date('Y') }} Sjim. Semua hak dilindungi.</p>
    </div>
</div>

</body>
</html>
