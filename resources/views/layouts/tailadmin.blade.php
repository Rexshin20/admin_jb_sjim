<!DOCTYPE html>
<html lang="id" dir="ltr" class="dark h-full bg-gray-900">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="csrf-token" content="{{ csrf_token() }}">
    <meta name="robots" content="noindex, nofollow">
    <title>@yield('title', 'Admin') | Sjim</title>
    <link rel="icon" type="image/png" href="{{ asset('assets/admin/logo.png') }}">
    @vite(['resources/css/app.css', 'resources/js/app.js'])
    @stack('head')
    <style>[x-cloak] { display: none !important; }</style>
</head>
<body class="font-outfit text-gray-900 dark:text-gray-100">
<div class="min-h-screen xl:flex" id="admApp" x-data>

    {{-- Overlay mobile --}}
    <div x-show="$store.sidebar.isMobileOpen" x-cloak @click="$store.sidebar.setMobileOpen(false)"
         class="fixed inset-0 z-40 bg-gray-900/50 xl:hidden"></div>

    {{-- Sidebar --}}
    <aside class="fixed top-0 start-0 z-50 flex h-screen w-[290px] flex-col border-e border-gray-200 bg-white transition-transform duration-200 dark:border-gray-800 dark:bg-gray-900 -translate-x-full xl:translate-x-0"
           :class="$store.sidebar.isMobileOpen ? 'translate-x-0' : '-translate-x-full rtl:translate-x-full xl:translate-x-0'">
        <div class="flex items-center gap-2 px-6 py-5">
            <a href="{{ route('admin') }}" class="inline-flex items-center rounded-xl bg-gray-900 px-3 py-2 dark:bg-gray-800">
                <img src="{{ asset('assets/admin/logo.png') }}" alt="Sjim" width="150" height="40" class="h-7 w-auto">
            </a>
        </div>

        <div class="flex flex-1 flex-col overflow-y-auto pb-4 custom-scrollbar">
            <nav id="admNav" class="px-6">
                @php
                    $navGroups = [
                        'Menu' => [
                            ['nav' => 'dashboard', 'label' => 'Dashboard', 'href' => route('admin'), 'icon' => 'menu'],
                        ],
                        'Master Data' => [
                            ['nav' => 'produk', 'label' => 'Produk', 'href' => route('admin.manage') . '#/produk', 'icon' => 'box'],
                            ['nav' => 'kategori', 'label' => 'Kategori Game', 'href' => route('admin.manage') . '#/kategori', 'icon' => 'list'],
                            ['nav' => 'banner', 'label' => 'Banner', 'href' => route('admin.manage') . '#/banner', 'icon' => 'table'],
                            ['nav' => 'grup', 'label' => 'Grup', 'href' => route('admin.manage') . '#/grup', 'icon' => 'users'],
                        ],
                        'Layanan' => [
                            ['nav' => 'rental', 'label' => 'Rental', 'href' => route('admin.manage') . '#/rental', 'icon' => 'time'],
                            ['nav' => 'japost', 'label' => 'Japost', 'href' => route('admin.manage') . '#/japost', 'icon' => 'file'],
                        ],
                        'Pengaturan' => [
                            ['nav' => 'pengaturan', 'label' => 'Pengaturan', 'href' => route('admin.manage') . '#/pengaturan', 'icon' => 'gear'],
                        ],
                    ];
                @endphp

                @foreach ($navGroups as $groupTitle => $items)
                    <div class="mb-6">
                        <h2 class="mb-4 text-xs uppercase text-gray-400">{{ $groupTitle }}</h2>
                        <ul class="flex flex-col gap-1">
                            @foreach ($items as $item)
                                <li>
                                    <a href="{{ $item['href'] }}" data-nav="{{ $item['nav'] }}"
                                       class="menu-item group menu-item-inactive">
                                        <span data-nav-icon class="menu-item-icon-inactive">
                                            <x-dynamic-component :component="'svg.' . $item['icon']" class="size-6" />
                                        </span>
                                        <span class="menu-item-text">{{ $item['label'] }}</span>
                                    </a>
                                </li>
                            @endforeach
                        </ul>
                    </div>
                @endforeach
            </nav>
        </div>

        <div class="border-t border-gray-200 px-6 py-4 dark:border-gray-800">
            <form method="POST" action="{{ route('logout') }}">
                @csrf
                <button type="submit" class="menu-item group menu-item-inactive w-full">
                    <span class="menu-item-icon-inactive"><x-svg.log-out class="size-6" /></span>
                    <span class="menu-item-text">Keluar</span>
                </button>
            </form>
        </div>
    </aside>

    {{-- Area utama --}}
    <div class="flex min-w-0 flex-1 flex-col transition-all duration-300 xl:ms-[290px]">
        {{-- Header --}}
        <header class="sticky top-0 z-40 flex w-full border-b border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900">
            <div class="flex grow items-center justify-between px-4 py-3 md:px-6">
                <div class="flex items-center gap-3">
                    <button @click="$store.sidebar.toggleMobileOpen()" type="button" aria-label="Buka menu"
                            class="grid size-10 place-items-center rounded-lg border border-gray-200 text-gray-500 hover:bg-gray-100 xl:hidden dark:border-gray-800 dark:text-gray-400 dark:hover:bg-gray-800">
                        <x-svg.menu class="size-5" />
                    </button>
                    <div>
                        <h1 id="viewTitle" class="text-lg font-semibold text-gray-800 dark:text-white/90">@yield('page-title', 'Dashboard')</h1>
                        <p id="viewSub" class="text-theme-xs text-gray-500 dark:text-gray-400">@yield('page-subtitle', '')</p>
                    </div>
                </div>

                <div class="flex items-center gap-3">
                    <div class="relative" x-data="dropdown" @click.outside="close()">
                        <button @click="toggle()" type="button"
                                class="flex items-center gap-3 rounded-lg px-2 py-1.5 hover:bg-gray-100 dark:hover:bg-gray-800">
                            <span class="grid size-9 place-items-center rounded-full bg-brand-50 text-sm font-semibold text-brand-500 dark:bg-brand-500/15 dark:text-brand-400">{{ strtoupper(substr(auth()->user()->name ?? 'A', 0, 1)) }}</span>
                            <span class="hidden text-left sm:block">
                                <span class="block text-sm font-medium text-gray-700 dark:text-gray-300">{{ auth()->user()->name ?? 'Admin' }}</span>
                                <span class="block text-xs text-gray-500 dark:text-gray-400">Administrator</span>
                            </span>
                            <x-svg.chevron-down class="hidden size-4 text-gray-500 sm:block" />
                        </button>
                        <div x-show="open" x-cloak
                             class="absolute right-0 mt-2 w-48 rounded-xl border border-gray-200 bg-white p-1.5 shadow-theme-lg dark:border-gray-800 dark:bg-gray-900">
                            <form method="POST" action="{{ route('logout') }}">
                                @csrf
                                <button type="submit" class="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-white/5">
                                    <x-svg.log-out class="size-4" /> Keluar
                                </button>
                            </form>
                        </div>
                    </div>
                </div>
            </div>
        </header>

        {{-- Konten --}}
        <main class="flex-1 p-4 md:p-6">
            <div class="mx-auto max-w-(--breakpoint-2xl)">
                @yield('content')
            </div>
        </main>
    </div>
</div>

<script>
    (function () {
        function currentNav() {
            if (window.location.pathname.indexOf('/admin/manage') === 0) {
                return (window.location.hash || '#/dashboard').replace(/^#\/?/, '') || 'dashboard';
            }
            if (window.location.pathname.replace(/\/$/, '') === '/admin') return 'dashboard';
            return '';
        }
        function paint() {
            var current = currentNav();
            document.querySelectorAll('[data-nav]').forEach(function (link) {
                var active = link.getAttribute('data-nav') === current;
                link.classList.toggle('menu-item-active', active);
                link.classList.toggle('menu-item-inactive', !active);
                var icon = link.querySelector('[data-nav-icon]');
                if (icon) {
                    icon.classList.toggle('menu-item-icon-active', active);
                    icon.classList.toggle('menu-item-icon-inactive', !active);
                }
            });
        }
        window.addEventListener('hashchange', paint);
        document.addEventListener('DOMContentLoaded', paint);
        paint();
    })();
</script>
@stack('scripts')
</body>
</html>
