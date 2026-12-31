<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="csrf-token" content="{{ csrf_token() }}">
    <meta name="admin-name" content="{{ auth()->user()->name ?? 'Admin' }}">
    <meta name="admin-email" content="{{ auth()->user()->email ?? '' }}">
    <meta name="robots" content="noindex, nofollow">
    <title>@yield('title', 'Admin') | Sjim</title>
    <link rel="icon" type="image/png" href="{{ asset('assets/admin/logo.png') }}">
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="{{ asset('assets/admin/tailadmin.css') }}">
    @stack('head')
</head>
<body class="ta-body">

<div class="ta-shell" id="admApp">
    <div class="ta-scrim" id="taScrim"></div>

    {{-- Sidebar --}}
    <aside class="ta-sidebar" id="taSidebar">
        <div class="ta-brand">
            <a href="{{ route('admin') }}" class="ta-brand-link">
                <span class="ta-brand-mark">
                    <img src="{{ asset('assets/admin/logo.png') }}" alt="Sjim" width="24" height="28">
                </span>
                <span class="ta-brand-text">
                    <strong>SJIM</strong>
                    <small>Admin Panel</small>
                </span>
            </a>
        </div>

        <div class="ta-nav-scroll">
            <nav class="ta-nav" id="admNav" aria-label="Menu admin">
                @php
                    $navGroups = [
                        'Menu' => [
                            ['nav' => 'dashboard', 'label' => 'Dashboard', 'href' => route('admin'), 'icon' => 'menu'],
                        ],
                        'Master Data' => [
                            ['nav' => 'produk', 'label' => 'Produk', 'href' => route('admin.manage') . '#/produk', 'icon' => 'box'],
                            ['nav' => 'kategori', 'label' => 'Jenis Game', 'href' => route('admin.manage') . '#/kategori', 'icon' => 'list'],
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
                    <div class="ta-nav-group">
                        <h2 class="ta-nav-title">{{ $groupTitle }}</h2>
                        <ul class="ta-nav-list">
                            @foreach ($items as $item)
                                <li>
                                    <a href="{{ $item['href'] }}" data-nav="{{ $item['nav'] }}" class="ta-nav-item">
                                        <span class="ta-nav-icon"><x-dynamic-component :component="'svg.' . $item['icon']" /></span>
                                        <span>{{ $item['label'] }}</span>
                                    </a>
                                </li>
                            @endforeach
                        </ul>
                    </div>
                @endforeach
            </nav>
        </div>

        <div class="ta-side-foot">
            <form method="POST" action="{{ route('logout') }}">
                @csrf
                <button type="submit" class="ta-logout-btn">
                    <x-svg.log-out />
                    <span>Keluar</span>
                </button>
            </form>
        </div>
    </aside>

    {{-- Area utama --}}
    <div class="ta-main">
        <header class="ta-topbar">
            <div class="ta-topbar-left">
                <button type="button" class="ta-menu-btn" id="taMenuBtn" aria-label="Buka menu">
                    <x-svg.menu />
                </button>
                <div>
                    <h1 class="ta-topbar-title" id="viewTitle">@yield('page-title', 'Dashboard')</h1>
                    <p class="ta-topbar-sub" id="viewSub">@yield('page-subtitle', '')</p>
                </div>
            </div>

            <div class="ta-user">
                <button type="button" class="ta-user-btn" id="taUserBtn" aria-label="Menu pengguna">
                    <span class="ta-avatar">{{ strtoupper(substr(auth()->user()->name ?? 'A', 0, 1)) }}</span>
                    <span class="ta-user-meta">
                        <span class="ta-user-name">{{ auth()->user()->name ?? 'Admin' }}</span>
                        <span class="ta-user-role">Administrator</span>
                    </span>
                    <x-svg.chevron-down />
                </button>
                <div class="ta-dropdown-menu" id="taUserMenu">
                    <form method="POST" action="{{ route('logout') }}">
                        @csrf
                        <button type="submit"><x-svg.log-out /> Keluar</button>
                    </form>
                </div>
            </div>
        </header>

        <main class="ta-content">
            <div class="ta-content-inner">
                @yield('content')
            </div>
        </main>
    </div>
</div>

<script src="{{ asset('assets/admin/layout.js') }}"></script>
@stack('scripts')
</body>
</html>
