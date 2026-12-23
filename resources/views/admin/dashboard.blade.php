@extends('layouts.tailadmin')

@section('title', 'Dashboard')
@section('page-title', 'Dashboard')
@section('page-subtitle', 'Ringkasan toko Sjim')

@section('content')
    @php
        $metrics = [
            ['title' => 'Total Produk', 'value' => (string) $stats['products'], 'sub' => $stats['available'] . ' tersedia · ' . $stats['sold'] . ' terjual', 'icon' => 'box', 'iconClass' => 'bg-brand-50 text-brand-500 dark:bg-brand-500/15 dark:text-brand-400'],
            ['title' => 'Estimasi Nilai Stok', 'value' => 'Rp' . number_format($stats['stockValue'], 0, ',', '.'), 'sub' => 'Dari ' . $stats['available'] . ' akun tersedia', 'icon' => 'target', 'iconClass' => 'bg-success-50 text-success-500 dark:bg-success-500/15 dark:text-success-400'],
            ['title' => 'Kategori Game', 'value' => (string) $stats['categories'], 'sub' => $stats['banners'] . ' banner tampil', 'icon' => 'list', 'iconClass' => 'bg-warning-50 text-warning-500 dark:bg-warning-500/15 dark:text-warning-400'],
            ['title' => 'Grup & Layanan', 'value' => (string) $stats['groups'], 'sub' => $stats['rentals'] . ' rental · ' . $stats['japosts'] . ' japost', 'icon' => 'users', 'iconClass' => 'bg-blue-light-50 text-blue-light-500 dark:bg-blue-light-500/15 dark:text-blue-light-400'],
        ];
    @endphp

    <div class="space-y-6">
        <div class="flex flex-wrap items-center justify-between gap-3">
            <div>
                <h2 class="text-xl font-semibold text-gray-800 dark:text-white/90">Selamat datang, {{ auth()->user()->name ?? 'Admin' }}</h2>
                <p class="mt-1 text-sm text-gray-500 dark:text-gray-400">{{ now()->locale('id')->translatedFormat('l, d F Y') }} · Semua perubahan tersimpan otomatis.</p>
            </div>
            <a href="{{ route('admin.manage') }}#/produk"
               class="inline-flex items-center gap-2 rounded-lg bg-brand-500 px-4 py-2.5 text-sm font-medium text-white shadow-theme-xs transition hover:bg-brand-600">
                <x-svg.plus class="size-4" />
                Kelola Toko
            </a>
        </div>

        {{-- Kartu metrik --}}
        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4 md:gap-6">
            @foreach ($metrics as $m)
                <div class="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] md:p-6">
                    <div class="flex h-12 w-12 items-center justify-center rounded-xl {{ $m['iconClass'] }}">
                        <x-dynamic-component :component="'svg.' . $m['icon']" class="size-6" />
                    </div>
                    <div class="mt-5">
                        <span class="text-sm text-gray-500 dark:text-gray-400">{{ $m['title'] }}</span>
                        <h4 class="mt-2 text-2xl font-bold text-gray-800 dark:text-white/90">{{ $m['value'] }}</h4>
                        <p class="mt-1 text-xs text-gray-500 dark:text-gray-400">{{ $m['sub'] }}</p>
                    </div>
                </div>
            @endforeach
        </div>

        {{-- Penghasilan 30 hari --}}
        <div class="grid grid-cols-12 gap-4 md:gap-6">
            <div class="col-span-12">
                <div class="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] md:p-6">
                    <div class="mb-4 flex flex-wrap items-start justify-between gap-3">
                        <div>
                            <h3 class="text-base font-medium text-gray-800 dark:text-white/90">Penghasilan 30 Hari</h3>
                            <p class="mt-1 text-sm text-gray-500 dark:text-gray-400">Akun terjual dalam 30 hari terakhir</p>
                        </div>
                        <div class="text-right">
                            <p class="text-2xl font-bold text-gray-800 dark:text-white/90">Rp{{ number_format($revenue['total'], 0, ',', '.') }}</p>
                            <p class="text-xs text-gray-500 dark:text-gray-400">{{ $revenue['count'] }} akun terjual</p>
                        </div>
                    </div>
                    @if ($revenue['count'] === 0)
                        <p class="mb-2 text-xs text-gray-500 dark:text-gray-400">Belum ada akun terjual dalam 30 hari terakhir.</p>
                    @endif
                    <div id="revenueChart"
                         data-labels="{{ json_encode($revenue['labels']) }}"
                         data-values="{{ json_encode($revenue['values']) }}"></div>
                </div>
            </div>
        </div>

        {{-- Grafik --}}
        <div class="grid grid-cols-12 gap-4 md:gap-6">
            <div class="col-span-12 xl:col-span-8">
                <div class="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] md:p-6">
                    <div class="mb-4">
                        <h3 class="text-base font-medium text-gray-800 dark:text-white/90">Nilai Stok per Game</h3>
                        <p class="mt-1 text-sm text-gray-500 dark:text-gray-400">Total harga akun tersedia di tiap kategori</p>
                    </div>
                    @if ($byGame->isEmpty())
                        <div class="flex h-[300px] flex-col items-center justify-center gap-2 text-center">
                            <x-svg.bar-chart class="size-10 text-gray-400" />
                            <p class="text-sm text-gray-500 dark:text-gray-400">Belum ada produk tersedia untuk digrafikkan.</p>
                        </div>
                    @else
                        <div id="stockByGameChart"
                             data-labels="{{ json_encode($byGame->pluck('game')->values()) }}"
                             data-values="{{ json_encode($byGame->pluck('value')->values()) }}"></div>
                    @endif
                </div>
            </div>
            <div class="col-span-12 xl:col-span-4">
                <div class="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] md:p-6">
                    <div class="mb-4">
                        <h3 class="text-base font-medium text-gray-800 dark:text-white/90">Status Produk</h3>
                        <p class="mt-1 text-sm text-gray-500 dark:text-gray-400">Akun tersedia vs terjual</p>
                    </div>
                    <div id="statusChart"
                         data-labels="{{ json_encode(['Tersedia', 'Terjual']) }}"
                         data-values="{{ json_encode([$stats['available'], $stats['sold']]) }}"></div>
                </div>
            </div>
        </div>

        {{-- Grafik tambahan --}}
        <div class="grid grid-cols-12 gap-4 md:gap-6">
            <div class="col-span-12 xl:col-span-8">
                <div class="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] md:p-6">
                    <div class="mb-4">
                        <h3 class="text-base font-medium text-gray-800 dark:text-white/90">5 Produk Termahal</h3>
                        <p class="mt-1 text-sm text-gray-500 dark:text-gray-400">Akun tersedia dengan harga jual tertinggi</p>
                    </div>
                    @if ($topProducts->isEmpty())
                        <div class="flex h-[300px] flex-col items-center justify-center gap-2 text-center">
                            <x-svg.box class="size-10 text-gray-400" />
                            <p class="text-sm text-gray-500 dark:text-gray-400">Belum ada produk tersedia.</p>
                        </div>
                    @else
                        <div id="topProductsChart"
                             data-labels="{{ json_encode($topProducts->pluck('name')->values()) }}"
                             data-values="{{ json_encode($topProducts->pluck('value')->values()) }}"></div>
                    @endif
                </div>
            </div>
            <div class="col-span-12 xl:col-span-4">
                <div class="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] md:p-6">
                    <div class="mb-4">
                        <h3 class="text-base font-medium text-gray-800 dark:text-white/90">Rata-rata Diskon</h3>
                        <p class="mt-1 text-sm text-gray-500 dark:text-gray-400">Dari produk yang sedang diskon</p>
                    </div>
                    <div id="discountGaugeChart" data-value="{{ $calc['avgDiscountPct'] }}"></div>
                </div>
            </div>
        </div>

        <div class="grid grid-cols-12 gap-4 md:gap-6">
            {{-- Produk terbaru --}}
            <div class="col-span-12 xl:col-span-8">
                <div class="rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/[0.03]">
                    <div class="flex items-center justify-between px-6 py-5">
                        <div>
                            <h3 class="text-base font-medium text-gray-800 dark:text-white/90">Produk Terbaru</h3>
                            <p class="mt-1 text-sm text-gray-500 dark:text-gray-400">5 produk dengan perubahan terakhir</p>
                        </div>
                        <a href="{{ route('admin.manage') }}#/produk"
                           class="rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-white/5">
                            Lihat semua
                        </a>
                    </div>
                    <div class="border-t border-gray-100 dark:border-gray-800">
                        @if ($recent->isEmpty())
                            <div class="flex flex-col items-center gap-3 px-6 py-12 text-center">
                                <x-svg.box class="size-10 text-gray-400" />
                                <p class="text-sm text-gray-500 dark:text-gray-400">Belum ada produk.</p>
                                <a href="{{ route('admin.manage') }}#/produk"
                                   class="rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white hover:bg-brand-600">Tambah Produk</a>
                            </div>
                        @else
                            <div class="overflow-x-auto">
                                <table class="w-full">
                                    <thead class="bg-gray-50 dark:bg-white/[0.02]">
                                        <tr>
                                            <th class="px-6 py-3 text-start text-xs font-medium uppercase text-gray-500 dark:text-gray-400">Produk</th>
                                            <th class="px-6 py-3 text-start text-xs font-medium uppercase text-gray-500 dark:text-gray-400">Harga</th>
                                            <th class="px-6 py-3 text-start text-xs font-medium uppercase text-gray-500 dark:text-gray-400">Status</th>
                                            <th class="px-6 py-3 text-start text-xs font-medium uppercase text-gray-500 dark:text-gray-400">Diperbarui</th>
                                        </tr>
                                    </thead>
                                    <tbody class="divide-y divide-gray-100 dark:divide-gray-800">
                                        @foreach ($recent as $p)
                                            <tr class="transition hover:bg-gray-50 dark:hover:bg-white/[0.02]">
                                                <td class="px-6 py-4">
                                                    <div class="flex items-center gap-3">
                                                        @php
                                                            $img = $p->image;
                                                            $servable = $img && (str_starts_with($img, 'uploads/') || str_starts_with($img, 'http://') || str_starts_with($img, 'https://') || str_starts_with($img, 'data:'));
                                                        @endphp
                                                        <span class="grid h-11 w-11 flex-shrink-0 place-items-center overflow-hidden rounded-lg border border-gray-200 bg-gray-100 text-gray-400 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-500">
                                                            @if ($servable)
                                                                <img src="{{ str_starts_with($img, 'uploads/') ? asset('storage/' . $img) : $img }}" alt="" class="h-full w-full object-cover" loading="lazy">
                                                            @else
                                                                <x-svg.box class="size-5" />
                                                            @endif
                                                        </span>
                                                        <div>
                                                            <p class="text-sm font-medium text-gray-800 dark:text-white/90">{{ $p->name }}</p>
                                                            <p class="text-xs text-gray-500 dark:text-gray-400">{{ $p->game ?: 'Tanpa game' }}{{ $p->badge ? ' · ' . $p->badge : '' }}</p>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td class="px-6 py-4 text-sm font-medium text-gray-800 dark:text-white/90">
                                                    Rp{{ number_format($p->discount_price > 0 && $p->discount_price < $p->price ? $p->discount_price : $p->price, 0, ',', '.') }}
                                                </td>
                                                <td class="px-6 py-4">
                                                    <span class="inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium {{ $p->sold ? 'bg-error-50 text-error-600 dark:bg-error-500/15 dark:text-error-400' : 'bg-success-50 text-success-600 dark:bg-success-500/15 dark:text-success-400' }}">
                                                        {{ $p->sold ? 'Terjual' : 'Tersedia' }}
                                                    </span>
                                                </td>
                                                <td class="px-6 py-4 text-sm text-gray-500 dark:text-gray-400">{{ optional($p->updated_at)->locale('id')->diffForHumans() }}</td>
                                            </tr>
                                        @endforeach
                                    </tbody>
                                </table>
                            </div>
                        @endif
                    </div>
                </div>
            </div>

            {{-- Kolom kanan: kalkulasi otomatis --}}
            <div class="col-span-12 space-y-4 xl:col-span-4 md:space-y-6">
                <div class="rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-white/[0.03]">
                    <div class="flex items-center justify-between">
                        <div>
                            <h3 class="text-base font-medium text-gray-800 dark:text-white/90">Kalkulasi</h3>
                            <p class="mt-1 text-sm text-gray-500 dark:text-gray-400">Dihitung otomatis dari data produk</p>
                        </div>
                        <span class="grid h-10 w-10 place-items-center rounded-lg bg-brand-50 text-brand-500 dark:bg-brand-500/15 dark:text-brand-400">
                            <x-svg.target class="size-5" />
                        </span>
                    </div>

                    <dl class="mt-5 space-y-3 text-sm">
                        <div class="flex items-center justify-between gap-3">
                            <dt class="text-gray-500 dark:text-gray-400">Potensi pendapatan</dt>
                            <dd class="font-semibold text-gray-800 dark:text-white/90">Rp{{ number_format($calc['potentialRevenue'], 0, ',', '.') }}</dd>
                        </div>
                        <div class="flex items-center justify-between gap-3">
                            <dt class="text-gray-500 dark:text-gray-400">Total potongan harga</dt>
                            <dd class="font-medium text-error-500">-Rp{{ number_format($calc['totalDiscount'], 0, ',', '.') }}</dd>
                        </div>
                        <div class="flex items-center justify-between gap-3">
                            <dt class="text-gray-500 dark:text-gray-400">Rata-rata harga akun</dt>
                            <dd class="font-medium text-gray-800 dark:text-white/90">Rp{{ number_format($calc['avgPrice'], 0, ',', '.') }}</dd>
                        </div>
                        <div class="flex items-center justify-between gap-3">
                            <dt class="text-gray-500 dark:text-gray-400">Rata-rata diskon</dt>
                            <dd class="font-medium text-gray-800 dark:text-white/90">{{ $calc['avgDiscountPct'] }}%</dd>
                        </div>
                        <div class="flex items-center justify-between gap-3">
                            <dt class="text-gray-500 dark:text-gray-400">Produk diskon</dt>
                            <dd class="font-medium text-gray-800 dark:text-white/90">{{ $calc['discountedCount'] }} dari {{ $stats['available'] }} tersedia</dd>
                        </div>
                    </dl>

                    <div class="mt-5 border-t border-gray-200 pt-4 dark:border-gray-800">
                        <p class="text-xs font-medium uppercase tracking-wider text-gray-400">Nilai stok per game</p>
                        @php $maxGameValue = (int) $byGame->max('value'); @endphp
                        @if ($byGame->isEmpty())
                            <p class="mt-2 text-sm text-gray-500 dark:text-gray-400">Belum ada produk tersedia.</p>
                        @else
                            <ul class="mt-3 space-y-3">
                                @foreach ($byGame as $g)
                                    @php $pct = $maxGameValue > 0 ? max(4, (int) round($g['value'] / $maxGameValue * 100)) : 0; @endphp
                                    <li>
                                        <div class="flex items-center justify-between gap-3 text-sm">
                                            <span class="font-medium text-gray-700 dark:text-gray-300">{{ $g['game'] }} <span class="text-gray-400">· {{ $g['count'] }}</span></span>
                                            <span class="text-gray-500 dark:text-gray-400">Rp{{ number_format($g['value'], 0, ',', '.') }}</span>
                                        </div>
                                        <div class="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800">
                                            <div class="h-full rounded-full bg-brand-500" style="width: {{ $pct }}%"></div>
                                        </div>
                                    </li>
                                @endforeach
                            </ul>
                        @endif
                    </div>
                </div>
            </div>
        </div>
    </div>
@endsection
