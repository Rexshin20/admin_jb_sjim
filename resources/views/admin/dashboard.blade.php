@extends('layouts.tailadmin')

@section('title', 'Dashboard')
@section('page-title', 'Dashboard')
@section('page-subtitle', '')

@section('content')
    @php
        $metrics = [
            ['title' => 'Produk', 'value' => (string) $stats['products'], 'sub' => $stats['available'] . ' tersedia · ' . $stats['sold'] . ' terjual', 'icon' => 'box'],
            ['title' => 'Nilai Stok', 'value' => 'Rp' . number_format($stats['stockValue'], 0, ',', '.'), 'sub' => $stats['available'] . ' akun tersedia', 'icon' => 'target'],
            ['title' => 'Kategori', 'value' => (string) $stats['categories'], 'sub' => $stats['banners'] . ' banner aktif', 'icon' => 'list'],
            ['title' => 'Grup', 'value' => (string) $stats['groups'], 'sub' => $stats['rentals'] . ' rental · ' . $stats['japosts'] . ' japost', 'icon' => 'users'],
        ];
    @endphp

    <div class="ta-stack">
        <div class="ta-welcome">
            <div>
                <h2>Halo, {{ auth()->user()->name ?? 'Admin' }}</h2>
                <p>{{ now()->locale('id')->translatedFormat('l, d F Y') }}</p>
            </div>
        </div>

        {{-- Kartu metrik --}}
        <div class="ta-metrics">
            @foreach ($metrics as $m)
                <div class="ta-metric">
                    <div class="ta-metric-top">
                        <span class="ta-metric-label">{{ $m['title'] }}</span>
                        <span class="ta-metric-icon">
                            <x-dynamic-component :component="'svg.' . $m['icon']" />
                        </span>
                    </div>
                    <span class="ta-metric-value">{{ $m['value'] }}</span>
                    <span class="ta-metric-sub">{{ $m['sub'] }}</span>
                </div>
            @endforeach
        </div>

        {{-- Penghasilan 30 hari --}}
        <div class="ta-card ta-card-pad">
            <div class="ta-chart-head" style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px;">
                <h3 class="ta-card-title">Penghasilan 30 Hari</h3>
                <div>
                    <p class="ta-revenue-total">Rp{{ number_format($revenue['total'], 0, ',', '.') }}</p>
                    <p class="ta-revenue-count">{{ $revenue['count'] }} terjual</p>
                </div>
            </div>
            @if ($revenue['count'] === 0)
                <p class="ta-chart-note">Belum ada penjualan.</p>
            @endif
            <div id="revenueChart"
                 data-labels="{{ json_encode($revenue['labels']) }}"
                 data-values="{{ json_encode($revenue['values']) }}"></div>
        </div>

        {{-- Grafik --}}
        <div class="ta-grid-charts">
            <div class="ta-card ta-card-pad">
                <div class="ta-chart-head">
                    <h3 class="ta-card-title">Nilai Stok per Game</h3>
                </div>
                @if ($byGame->isEmpty())
                    <div class="ta-empty" style="height:280px;">
                        <x-svg.bar-chart />
                        <p>Belum ada data.</p>
                    </div>
                @else
                    <div id="stockByGameChart"
                         data-labels="{{ json_encode($byGame->pluck('game')->values()) }}"
                         data-values="{{ json_encode($byGame->pluck('value')->values()) }}"></div>
                @endif
            </div>
            <div class="ta-card ta-card-pad">
                <div class="ta-chart-head">
                    <h3 class="ta-card-title">Status Produk</h3>
                </div>
                <div id="statusChart"
                     data-labels="{{ json_encode(['Tersedia', 'Terjual']) }}"
                     data-values="{{ json_encode([$stats['available'], $stats['sold']]) }}"></div>
            </div>
        </div>

        {{-- Grafik tambahan --}}
        <div class="ta-grid-charts">
            <div class="ta-card ta-card-pad">
                <div class="ta-chart-head">
                    <h3 class="ta-card-title">5 Produk Termahal</h3>
                </div>
                @if ($topProducts->isEmpty())
                    <div class="ta-empty" style="height:280px;">
                        <x-svg.box />
                        <p>Belum ada produk.</p>
                    </div>
                @else
                    <div id="topProductsChart"
                         data-labels="{{ json_encode($topProducts->pluck('name')->values()) }}"
                         data-values="{{ json_encode($topProducts->pluck('value')->values()) }}"></div>
                @endif
            </div>
            <div class="ta-card ta-card-pad">
                <div class="ta-chart-head">
                    <h3 class="ta-card-title">Rata-rata Diskon</h3>
                </div>
                <div id="discountGaugeChart" data-value="{{ $calc['avgDiscountPct'] }}"></div>
            </div>
        </div>

        <div class="ta-grid-main">
            {{-- Produk terbaru --}}
            <div class="ta-card">
                <div class="ta-card-head">
                    <h3 class="ta-card-title">Produk Terbaru</h3>
                    <a href="{{ route('admin.manage') }}#/produk" class="ta-btn ta-btn--sm">Lihat semua</a>
                </div>
                <div class="ta-card-body">
                    @if ($recent->isEmpty())
                        <div class="ta-empty">
                            <x-svg.box />
                            <p>Belum ada produk.</p>
                            <a href="{{ route('admin.manage') }}#/produk" class="ta-btn ta-btn--primary ta-btn--sm">Tambah Produk</a>
                        </div>
                    @else
                        <div class="ta-table-wrap">
                            <table class="ta-table">
                                <thead>
                                    <tr>
                                        <th>Produk</th>
                                        <th>Harga</th>
                                        <th>Status</th>
                                        <th>Diperbarui</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    @foreach ($recent as $p)
                                        <tr>
                                            <td>
                                                @php
                                                    $img = $p->image;
                                                    $servable = $img && (str_starts_with($img, 'uploads/') || str_starts_with($img, 'http://') || str_starts_with($img, 'https://') || str_starts_with($img, 'data:'));
                                                @endphp
                                                <div class="ta-prod-cell">
                                                    <span class="ta-thumb">
                                                        @if ($servable)
                                                            <img src="{{ str_starts_with($img, 'uploads/') ? asset('storage/' . $img) : $img }}" alt="" loading="lazy">
                                                        @else
                                                            <x-svg.box />
                                                        @endif
                                                    </span>
                                                    <div>
                                                        <p class="ta-prod-name">{{ $p->name }}</p>
                                                        <p class="ta-prod-sub">{{ $p->game ?: 'Tanpa game' }}{{ $p->badge ? ' · ' . $p->badge : '' }}</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td><span class="ta-price">Rp{{ number_format($p->discount_price > 0 && $p->discount_price < $p->price ? $p->discount_price : $p->price, 0, ',', '.') }}</span></td>
                                            <td>
                                                <span class="ta-badge {{ $p->sold ? 'ta-badge--error' : 'ta-badge--success' }}">
                                                    <span class="ta-badge-dot"></span>
                                                    {{ $p->sold ? 'Terjual' : 'Tersedia' }}
                                                </span>
                                            </td>
                                            <td class="ta-cell-muted">{{ optional($p->updated_at)->locale('id')->diffForHumans() }}</td>
                                        </tr>
                                    @endforeach
                                </tbody>
                            </table>
                        </div>
                    @endif
                </div>
            </div>

            {{-- Kolom kanan: kalkulasi otomatis --}}
            <div class="ta-card ta-card-pad">
                <div class="ta-calc-head">
                    <h3 class="ta-calc-title">Ringkasan</h3>
                    <span class="ta-calc-icon"><x-svg.target /></span>
                </div>

                <dl class="ta-kv">
                    <div class="ta-kv-row">
                        <dt>Potensi pendapatan</dt>
                        <dd>Rp{{ number_format($calc['potentialRevenue'], 0, ',', '.') }}</dd>
                    </div>
                    <div class="ta-kv-row">
                        <dt>Total potongan harga</dt>
                        <dd class="ta-neg">-Rp{{ number_format($calc['totalDiscount'], 0, ',', '.') }}</dd>
                    </div>
                    <div class="ta-kv-row">
                        <dt>Rata-rata harga akun</dt>
                        <dd>Rp{{ number_format($calc['avgPrice'], 0, ',', '.') }}</dd>
                    </div>
                    <div class="ta-kv-row">
                        <dt>Rata-rata diskon</dt>
                        <dd>{{ $calc['avgDiscountPct'] }}%</dd>
                    </div>
                    <div class="ta-kv-row">
                        <dt>Produk diskon</dt>
                        <dd>{{ $calc['discountedCount'] }} dari {{ $stats['available'] }} tersedia</dd>
                    </div>
                </dl>

                <div class="ta-calc-games">
                    <p class="ta-calc-games-title">Nilai stok per game</p>
                    @php $maxGameValue = (int) $byGame->max('value'); @endphp
                    @if ($byGame->isEmpty())
                        <p class="ta-calc-empty">Belum ada produk tersedia.</p>
                    @else
                        <ul class="ta-calc-list">
                            @foreach ($byGame as $g)
                                @php $pct = $maxGameValue > 0 ? max(4, (int) round($g['value'] / $maxGameValue * 100)) : 0; @endphp
                                <li>
                                    <div class="ta-calc-row-head">
                                        <span class="ta-game">{{ $g['game'] }} <span class="ta-game-count">· {{ $g['count'] }}</span></span>
                                        <span class="ta-game-value">Rp{{ number_format($g['value'], 0, ',', '.') }}</span>
                                    </div>
                                    <div class="ta-bar"><span style="width: {{ $pct }}%"></span></div>
                                </li>
                            @endforeach
                        </ul>
                    @endif
                </div>
            </div>
        </div>
    </div>
@endsection

@push('scripts')
    <script src="{{ asset('assets/vendor/apexcharts.min.js') }}"></script>
    <script src="{{ asset('assets/admin/charts.js') }}"></script>
@endpush
