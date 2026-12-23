@extends('layouts.tailadmin')

@section('title', 'Kelola Toko')
@section('page-title', 'Dashboard')
@section('page-subtitle', 'Ringkasan toko Sjim')

@push('head')
    <link rel="stylesheet" href="{{ asset('assets/admin/admin.css') }}">
@endpush

@section('content')
    <div id="admContent"></div>

    <!-- ===== DRAWER (form edit) ===== -->
    <div class="adm-overlay" id="drawerOverlay" hidden></div>
    <aside class="adm-drawer" id="drawer" role="dialog" aria-modal="true" aria-labelledby="drawerTitle" hidden>
        <header class="adm-drawer-head">
            <div>
                <p class="adm-drawer-eyebrow" id="drawerEyebrow"></p>
                <h2 id="drawerTitle"></h2>
            </div>
            <button type="button" class="adm-icon-btn" id="drawerClose" aria-label="Tutup">
                <svg viewBox="0 0 24 24"><path d="M18 6 6 18M6 6l12 12"/></svg>
            </button>
        </header>
        <div class="adm-drawer-body" id="drawerBody"></div>
        <footer class="adm-drawer-foot" id="drawerFoot"></footer>
    </aside>

    <!-- ===== MODAL (konfirmasi / form kecil) ===== -->
    <div class="adm-modal" id="modal" hidden>
        <div class="adm-modal-card" id="modalCard" role="dialog" aria-modal="true"></div>
    </div>

    <div class="adm-toasts" id="toasts" aria-live="polite"></div>
    <input type="file" id="filePick" accept="image/*" hidden>
@endsection

@push('scripts')
    <script src="{{ asset('assets/admin/admin.js') }}"></script>
@endpush
