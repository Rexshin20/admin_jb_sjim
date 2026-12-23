<!doctype html>
<html lang="id" class="dark h-full">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="robots" content="noindex, nofollow">
    <meta name="csrf-token" content="{{ csrf_token() }}">
    <title>Masuk Admin | Sjim</title>
    <link rel="icon" type="image/png" href="{{ asset('assets/admin/logo.png') }}">
    @vite(['resources/css/app.css', 'resources/js/app.js'])
</head>
<body class="font-outfit text-gray-100">

<div class="relative flex min-h-screen items-center justify-center bg-gray-900 px-4 py-10">
    <div class="w-full max-w-md">
        <div class="rounded-2xl border border-gray-800 bg-white/[0.03] p-8 shadow-theme-lg sm:p-10">
            <div class="flex justify-center">
                <span class="inline-flex items-center rounded-xl bg-gray-900 px-4 py-2.5 dark:bg-gray-800">
                    <img src="{{ asset('assets/admin/logo.png') }}" alt="Sjim" width="150" height="40" class="h-8 w-auto">
                </span>
            </div>

            <h1 class="mt-6 text-center text-xl font-semibold text-gray-800 dark:text-white/90">Admin Panel</h1>
            <p class="mt-2 text-center text-sm text-gray-500 dark:text-gray-400">Masuk untuk mengelola toko Sjim.</p>

            <form method="POST" action="{{ route('login.attempt') }}" class="mt-7 space-y-5" autocomplete="off">
                @csrf

                <div>
                    <label for="email" class="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-400">Email admin</label>
                    <input id="email" name="email" type="email" value="{{ old('email') }}" placeholder="admin@sjim.local"
                           autocomplete="username" required autofocus
                           class="h-11 w-full rounded-lg border border-gray-300 bg-transparent px-4 py-2.5 text-sm text-gray-800 placeholder:text-gray-400 focus:border-brand-300 focus:ring-3 focus:ring-brand-500/10 focus:outline-hidden dark:border-gray-700 dark:bg-gray-900 dark:text-white/90 dark:placeholder:text-white/30 dark:focus:border-brand-800">
                </div>

                <div>
                    <label for="password" class="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-400">Kata sandi</label>
                    <input id="password" name="password" type="password" placeholder="Masukkan kata sandi"
                           autocomplete="current-password" required
                           class="h-11 w-full rounded-lg border border-gray-300 bg-transparent px-4 py-2.5 text-sm text-gray-800 placeholder:text-gray-400 focus:border-brand-300 focus:ring-3 focus:ring-brand-500/10 focus:outline-hidden dark:border-gray-700 dark:bg-gray-900 dark:text-white/90 dark:placeholder:text-white/30 dark:focus:border-brand-800">
                </div>

                <label class="flex items-center gap-3 text-sm text-gray-700 dark:text-gray-400">
                    <input type="checkbox" name="remember" value="1"
                           class="h-4 w-4 rounded border-gray-300 accent-brand-500 dark:border-gray-700">
                    Ingat saya di perangkat ini
                </label>

                @if ($errors->any())
                    <div class="rounded-lg border border-error-100 bg-error-50 px-4 py-3 text-sm text-error-600 dark:border-error-500/20 dark:bg-error-500/10 dark:text-error-400">
                        {{ $errors->first() }}
                    </div>
                @endif

                <button type="submit"
                        class="flex w-full items-center justify-center rounded-lg bg-brand-500 px-4 py-3 text-sm font-medium text-white shadow-theme-xs transition hover:bg-brand-600">
                    Masuk
                </button>
            </form>
        </div>

        <p class="mt-6 text-center text-xs text-gray-500 dark:text-gray-400">© {{ date('Y') }} Sjim. Semua hak dilindungi.</p>
    </div>
</div>

</body>
</html>
