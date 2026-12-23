/* ==========================================================================
   SJIM — Admin Panel (vanilla JS, tanpa dependensi)
   Mengelola data toko di js/data.js: produk, gambar, banner, kategori,
   grup, rental, japost, dan pengaturan.

   Cara menyimpan perubahan:
     1) Server lokal (node server.js) -> tulis langsung js/data.js + upload gambar
     2) GitHub (situs statis / GitHub Pages) -> commit via GitHub API (butuh token)
     3) Browser lokal (localStorage) -> pratinjau di browser ini saja
   ========================================================================== */
(function () {
  'use strict';

  // ---------- Konfigurasi ----------
  var ADMIN_PASSWORD = 'sjim2026'; // <-- ganti kata sandi login admin di sini
  var LS_OVERRIDE = 'sjim_data_override';
  var LS_GH = 'sjim_admin_gh';
  var SS_AUTH = 'sjim_admin_auth';
  var GH_DEFAULT = { owner: 'Rexshin20', repo: 'jb_jims', branch: 'main', token: '', remember: true };
  var DATA_HEADER =
    '/* ============================================================\n' +
    '   SJIM — Data toko (diedit lewat Admin Panel / admin.html)\n' +
    '   File ini di-generate ulang otomatis saat admin menekan Simpan.\n' +
    '   - config.waNumber / japostWaNumber / csNumber : nomor WhatsApp (62xxx)\n' +
    '   - products[].sold true = tampil stempel SOLD & tombol terkunci\n' +
    '   - rentals / japosts : array kosong = tampil empty state\n' +
    '   ============================================================ */\n';
  var IMG_RULES = {
    product: { folder: 'assets/img/products', prefix: 'produk', w: 800, h: 1000, quality: 0.8, aspect: 'is-cover' },
    banner: { folder: 'assets/img/banners', prefix: 'banner', w: 1200, h: 400, quality: 0.82, aspect: 'is-banner' },
    category: { folder: 'assets/img/categories', prefix: 'kategori', w: 512, h: 512, quality: 0.85, aspect: 'is-square' },
    group: { folder: 'assets/img/groups', prefix: 'grup', w: 256, h: 256, quality: 0.85, aspect: 'is-square' },
    rental: { folder: 'assets/img/rentals', prefix: 'rental', w: 800, h: 1000, quality: 0.8, aspect: 'is-cover' },
    japost: { folder: 'assets/img/japosts', prefix: 'japost', w: 800, h: 1000, quality: 0.8, aspect: 'is-cover' }
  };
  var BADGE_OPTIONS = ['PELAJAR', 'BEST SELLER', 'LIMITED', 'HOT', 'MYTHIC'];

  // ---------- Icons ----------
  var I = {
    search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
    plus: '<path d="M5 12h14M12 5v14"/>',
    edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
    trash: '<path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M10 11v6M14 11v6"/>',
    copy: '<rect width="14" height="14" x="8" y="8" rx="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>',
    x: '<path d="M18 6 6 18M6 6l12 12"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    alert: '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><path d="M12 9v4M12 17h.01"/>',
    info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>',
    upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m17 8-5-5-5 5M12 3v12"/>',
    image: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.09-3.09a2 2 0 0 0-2.82 0L6 21"/>',
    save: '<path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><path d="M17 21v-8H7v8M7 3v5h8"/>',
    refresh: '<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/>',
    download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5M12 15V3"/>',
    external: '<path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',
    box: '<path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/>',
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
    clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
    fileText: '<path d="M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-2 2Zm0 0a2 2 0 0 1-2-2v-9c0-1.1.9-2 2-2h2"/><path d="M18 14h-8M15 18h-5M10 6h8v4h-8V6Z"/>',
    settings: '<path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/>',
    chevronLeft: '<path d="m15 18-6-6 6-6"/>',
    chevronRight: '<path d="m9 18 6-6-6-6"/>',
    eye: '<path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>',
    server: '<rect x="2" y="2" width="20" height="8" rx="2"/><rect x="2" y="14" width="20" height="8" rx="2"/><path d="M6 6h.01M6 18h.01"/>',
    cloud: '<path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/>',
    star: '<path d="m12 2 3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>',
    link: '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>',
    loader: '<path d="M21 12a9 9 0 1 1-6.219-8.56"/>'
  };
  function ico(name, size) {
    var s = size || 16;
    return '<svg class="adm-ico" viewBox="0 0 24 24" width="' + s + '" height="' + s + '" aria-hidden="true">' + (I[name] || '') + '</svg>';
  }

  // ---------- Helper umum ----------
  function $(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function num(v) {
    var n = Number(String(v == null ? '' : v).replace(/\D/g, ''));
    return isFinite(n) ? n : 0;
  }
  function fmt(n) {
    n = Math.round(Number(n) || 0);
    return 'Rp' + String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  }
  function fmtNum(n) {
    n = Math.round(Number(n) || 0);
    return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  }
  function trim(s) { return String(s == null ? '' : s).trim(); }
  function slugify(s) {
    return String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'akun';
  }
  function rnd(n) {
    var out = '', chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
    for (var i = 0; i < n; i++) out += chars.charAt(Math.floor(Math.random() * chars.length));
    return out;
  }
  function uuid() {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
      var r = Math.random() * 16 | 0, v = c === 'x' ? r : (r & 0x3 | 0x8);
      return v.toString(16);
    });
  }
  function debounce(fn, ms) {
    var t;
    return function () {
      var args = arguments, self = this;
      clearTimeout(t);
      t = setTimeout(function () { fn.apply(self, args); }, ms);
    };
  }
  function finalPrice(p) {
    return (typeof p.discountPrice === 'number' && p.discountPrice > 0 && p.discountPrice < p.price) ? p.discountPrice : p.price;
  }
  function discountPct(p) {
    var f = finalPrice(p);
    return f < p.price ? Math.max(1, Math.round((1 - f / p.price) * 100)) : 0;
  }
  function isValidData(obj) {
    return !!(obj && typeof obj === 'object' && obj.config && typeof obj.config === 'object' &&
      Array.isArray(obj.products) && Array.isArray(obj.categories) && Array.isArray(obj.banners));
  }
  function dataJsText(data) {
    return DATA_HEADER + 'window.SJIM_DATA = ' + JSON.stringify(data, null, 2) + ';\n';
  }
  function normalizeData(raw) {
    var d = clone(raw || {});
    var defCfg = {
      brandName: 'Sjim', domain: 'SJIM.WEB.ID', waNumber: '', japostWaNumber: '', csNumber: '',
      perPage: 20, stockPerPageHome: 20, searchPerPage: 12, homeStockCount: 20,
      groupTitle: 'Gabung Grup Sjim', groupDesc: ''
    };
    d.config = Object.assign(defCfg, d.config || {});
    d.categories = Array.isArray(d.categories) ? d.categories : [];
    d.banners = Array.isArray(d.banners) ? d.banners : [];
    d.products = Array.isArray(d.products) ? d.products : [];
    d.groups = Array.isArray(d.groups) ? d.groups : [];
    d.rentals = Array.isArray(d.rentals) ? d.rentals : [];
    d.japosts = Array.isArray(d.japosts) ? d.japosts : [];
    return d;
  }
  // Rapikan data sebelum disimpan / dipublikasikan.
  function sanitizeForSave(data) {
    var d = clone(data);
    d.products.forEach(function (p, i) {
      p.idx = i + 1;
      p.id = trim(p.id) || ('produk-' + uuid());
      p.name = trim(p.name) || 'Akun Game';
      p.game = trim(p.game) || '';
      p.price = Math.max(0, Math.round(num(p.price)));
      var dp = Math.round(num(p.discountPrice));
      p.discountPrice = (dp > 0 && dp < p.price) ? dp : p.price;
      p.rating = Math.min(5, Math.max(1, Math.round(num(p.rating)) || 5));
      p.badge = trim(p.badge);
      p.specs = (Array.isArray(p.specs) ? p.specs : []).map(trim).filter(Boolean);
      p.sold = !!p.sold;
      var imgs = (Array.isArray(p.images) ? p.images : []).filter(function (x) { return typeof x === 'string' && x; });
      var all = [p.image].concat(imgs).filter(function (x, idx, arr) { return typeof x === 'string' && x && arr.indexOf(x) === idx; });
      p.image = p.image || all[0] || '';
      p.images = all.indexOf(p.image) === -1 ? [p.image].concat(all).filter(Boolean) : all;
    });
    d.banners.forEach(function (b, i) {
      b.id = trim(b.id) || ('banner-' + (i + 1));
      b.image = trim(b.image);
      b.alt = trim(b.alt) || ('Banner ' + (i + 1));
    });
    d.categories.forEach(function (c) {
      c.id = trim(c.id) || ('category-' + slugify(c.label));
      c.label = trim(c.label) || 'Game';
      c.slug = trim(c.slug) || slugify(c.label);
      c.image = trim(c.image);
    });
    d.groups.forEach(function (g, i) {
      g.id = trim(g.id) || ('grup-' + (i + 1));
      g.name = trim(g.name) || 'Grup';
      g.url = trim(g.url) || '#/grup';
      g.internal = !!g.internal;
      g.image = trim(g.image) || 'assets/img/group-icon.png';
    });
    d.rentals.forEach(function (r) {
      r.id = trim(r.id) || ('rental-' + uuid().slice(0, 8));
      r.name = trim(r.name) || 'Rental Akun';
      r.game = trim(r.game);
      r.price = Math.max(0, Math.round(num(r.price)));
      r.image = trim(r.image);
      r.booking = !!r.booking;
      if (r.booking) r.status = 'booking'; else delete r.status;
    });
    d.japosts.forEach(function (j) {
      j.id = trim(j.id) || ('japost-' + uuid().slice(0, 8));
      j.name = trim(j.name) || 'Japost';
      j.game = trim(j.game);
      var jp = trim(j.price);
      if (jp === '' || !(Math.round(num(jp)) > 0)) {
        delete j.price;
        j.priceLabel = trim(j.priceLabel) || 'Hubungi admin';
      } else {
        j.price = Math.round(num(jp));
        delete j.priceLabel;
      }
      j.image = trim(j.image);
    });
    return d;
  }
  function parseImported(text) {
    var t = String(text || '').replace(/^\uFEFF/, '').trim();
    var jsonText = t;
    if (/^(\/\*[\s\S]*?\*\/\s*)*(window\.)?SJIM_DATA\s*=/.test(t)) {
      jsonText = t.replace(/^(\/\*[\s\S]*?\*\/\s*)*/, '').replace(/^(window\.)?SJIM_DATA\s*=\s*/, '').replace(/;\s*$/, '');
    }
    var obj = JSON.parse(jsonText);
    if (!isValidData(obj)) throw new Error('Struktur data tidak dikenali (butuh config, products, categories, banners).');
    return obj;
  }

  // ---------- State ----------
  var state = {
    data: null,
    base: '',
    view: 'dashboard',
    mode: 'local',            // 'server' | 'github' | 'local'
    serverAvailable: false,
    overrideActive: false,
    dataSource: 'file',       // 'server' | 'file' | 'override'
    gh: clone(GH_DEFAULT),
    ghStatus: null,           // hasil tes koneksi terakhir { ok, text }
    ghForm: null,             // isian form GitHub yang gagal tersimpan (agar tidak hilang saat re-render)
    ghBusy: false,
    pending: {},              // path -> Blob (gambar baru, belum di-upload)
    pendingUrls: {},          // path -> objectURL untuk pratinjau
    localPreviews: {},        // path -> objectURL gambar yang sudah di-publish via GitHub (repo belum tentu ada di lokal)
    filters: { produkSearch: '', produkGame: '', produkStatus: '', produkPage: 1 },
    drawerOpen: false,
    busy: false
  };

  // ---------- Penyimpanan browser ----------
  function readOverride() {
    try {
      var raw = localStorage.getItem(LS_OVERRIDE);
      if (!raw) return null;
      var obj = JSON.parse(raw);
      return isValidData(obj) ? obj : null;
    } catch (e) { return null; }
  }
  function loadGhConfig() {
    var cfg = clone(GH_DEFAULT);
    try {
      var raw = localStorage.getItem(LS_GH);
      if (raw) {
        var obj = JSON.parse(raw);
        if (obj && typeof obj === 'object') {
          cfg.owner = trim(obj.owner) || cfg.owner;
          cfg.repo = trim(obj.repo) || cfg.repo;
          cfg.branch = trim(obj.branch) || cfg.branch;
          cfg.token = trim(obj.token) || '';
          cfg.remember = obj.remember !== false;
        }
      }
    } catch (e) {}
    return cfg;
  }
  function saveGhConfig() {
    try {
      if (state.gh.token) {
        localStorage.setItem(LS_GH, JSON.stringify({
          owner: state.gh.owner, repo: state.gh.repo, branch: state.gh.branch,
          token: state.gh.token, remember: state.gh.remember
        }));
      } else {
        localStorage.removeItem(LS_GH);
      }
    } catch (e) {}
  }

  // ---------- Konversi file ----------
  function blobToBase64(blob) {
    return new Promise(function (resolve, reject) {
      var fr = new FileReader();
      fr.onload = function () {
        var s = String(fr.result || '');
        resolve(s.slice(s.indexOf(',') + 1));
      };
      fr.onerror = function () { reject(new Error('Gagal membaca file.')); };
      fr.readAsDataURL(blob);
    });
  }
  function blobToDataUrl(blob) {
    return new Promise(function (resolve, reject) {
      var fr = new FileReader();
      fr.onload = function () { resolve(String(fr.result || '')); };
      fr.onerror = function () { reject(new Error('Gagal membaca file.')); };
      fr.readAsDataURL(blob);
    });
  }
  function dataUrlToBlob(dataUrl) {
    var parts = String(dataUrl).split(',');
    var mime = (parts[0].match(/:(.*?);/) || [])[1] || 'image/webp';
    var bin = atob(parts[1] || '');
    var bytes = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new Blob([bytes], { type: mime });
  }
  function mimeExt(type) {
    if (/png/i.test(type)) return 'png';
    if (/jpe?g/i.test(type)) return 'jpg';
    if (/gif/i.test(type)) return 'gif';
    return 'webp';
  }

  // Kompres + crop gambar di browser menjadi WebP dengan ukuran tetap.
  function processImage(file, rule) {
    return new Promise(function (resolve, reject) {
      if (!file || !/^image\//.test(file.type)) return reject(new Error('File yang dipilih bukan gambar.'));
      var url = URL.createObjectURL(file);
      var img = new Image();
      img.onload = function () {
        try {
          var cw = rule.w, ch = rule.h;
          var canvas = document.createElement('canvas');
          canvas.width = cw; canvas.height = ch;
          var ctx = canvas.getContext('2d');
          ctx.imageSmoothingEnabled = true;
          ctx.imageSmoothingQuality = 'high';
          var sw = img.naturalWidth || img.width, sh = img.naturalHeight || img.height;
          if (!sw || !sh) throw new Error('Ukuran gambar tidak valid.');
          var scale = Math.max(cw / sw, ch / sh);
          var dw = sw * scale, dh = sh * scale;
          ctx.drawImage(img, (cw - dw) / 2, (ch - dh) / 2, dw, dh);
          var q = rule.quality || 0.82;
          function finish(blob, ext) {
            URL.revokeObjectURL(url);
            if (!blob) return reject(new Error('Gagal memproses gambar.'));
            blobToDataUrl(blob).then(function (dataUrl) {
              resolve({ blob: blob, dataUrl: dataUrl, ext: ext });
            }, reject);
          }
          if (!canvas.toBlob) { URL.revokeObjectURL(url); return reject(new Error('Browser tidak mendukung pengolahan gambar.')); }
          canvas.toBlob(function (b) {
            if (b && b.type === 'image/webp') finish(b, 'webp');
            else canvas.toBlob(function (b2) { finish(b2, b2 && b2.type === 'image/jpeg' ? 'jpg' : 'png'); }, 'image/jpeg', q);
          }, 'image/webp', q);
        } catch (err) {
          URL.revokeObjectURL(url);
          reject(err);
        }
      };
      img.onerror = function () { URL.revokeObjectURL(url); reject(new Error('Gambar tidak bisa dibaca.')); };
      img.src = url;
    });
  }

  // Nilai gambar siap pakai: data URL (mode browser) atau path + pending blob (server/GitHub).
  function makeImageValue(processed, rule) {
    if (state.mode === 'local') return processed.dataUrl;
    var path = rule.folder + '/' + rule.prefix + '-' + Date.now().toString(36) + '-' + rnd(4) + '.' + processed.ext;
    if (state.pendingUrls[path]) { try { URL.revokeObjectURL(state.pendingUrls[path]); } catch (e) {} }
    state.pending[path] = processed.blob;
    state.pendingUrls[path] = URL.createObjectURL(processed.blob);
    return path;
  }
  function imageSrc(value) {
    if (!value) return '';
    if (state.pendingUrls[value]) return state.pendingUrls[value];
    if (state.localPreviews[value]) return state.localPreviews[value];
    if (value.indexOf('assets/') === 0) return '/' + value;
    return value;
  }

  // Kumpulkan gambar baru (pending blob / data URL) menjadi file siap upload.
  async function collectUploads(data) {
    var files = [];
    var seen = {};
    var dataUrlMap = {};
    async function handle(value, rule) {
      if (typeof value !== 'string' || !value) return value;
      if (state.pending[value]) {
        if (!seen[value]) { seen[value] = true; files.push({ path: value, blob: state.pending[value] }); }
        return value;
      }
      if (value.indexOf('data:image/') === 0) {
        if (dataUrlMap[value]) return dataUrlMap[value];
        var blob = dataUrlToBlob(value);
        var path = rule.folder + '/' + rule.prefix + '-' + Date.now().toString(36) + '-' + rnd(4) + '.' + mimeExt(blob.type);
        while (seen[path]) path = rule.folder + '/' + rule.prefix + '-' + Date.now().toString(36) + '-' + rnd(4) + '.' + mimeExt(blob.type);
        seen[path] = true;
        dataUrlMap[value] = path;
        files.push({ path: path, blob: blob });
        return path;
      }
      return value;
    }
    var i;
    for (i = 0; i < data.banners.length; i++) data.banners[i].image = await handle(data.banners[i].image, IMG_RULES.banner);
    for (i = 0; i < data.categories.length; i++) data.categories[i].image = await handle(data.categories[i].image, IMG_RULES.category);
    for (i = 0; i < data.products.length; i++) {
      var p = data.products[i];
      p.image = await handle(p.image, IMG_RULES.product);
      if (Array.isArray(p.images)) {
        for (var j = 0; j < p.images.length; j++) p.images[j] = await handle(p.images[j], IMG_RULES.product);
      }
    }
    for (i = 0; i < data.groups.length; i++) data.groups[i].image = await handle(data.groups[i].image, IMG_RULES.group);
    for (i = 0; i < data.rentals.length; i++) data.rentals[i].image = await handle(data.rentals[i].image, IMG_RULES.rental);
    for (i = 0; i < data.japosts.length; i++) data.japosts[i].image = await handle(data.japosts[i].image, IMG_RULES.japost);
    return { data: data, files: files };
  }

  // Untuk mode browser: gambar pending diubah menjadi data URL agar tersimpan di localStorage.
  async function swapPendingForDataUrls(data) {
    var cache = {};
    async function handle(value) {
      if (typeof value !== 'string' || !state.pending[value]) return value;
      if (!cache[value]) cache[value] = await blobToDataUrl(state.pending[value]);
      return cache[value];
    }
    var i;
    for (i = 0; i < data.banners.length; i++) data.banners[i].image = await handle(data.banners[i].image);
    for (i = 0; i < data.categories.length; i++) data.categories[i].image = await handle(data.categories[i].image);
    for (i = 0; i < data.products.length; i++) {
      var p = data.products[i];
      p.image = await handle(p.image);
      if (Array.isArray(p.images)) for (var j = 0; j < p.images.length; j++) p.images[j] = await handle(p.images[j]);
    }
    for (i = 0; i < data.groups.length; i++) data.groups[i].image = await handle(data.groups[i].image);
    for (i = 0; i < data.rentals.length; i++) data.rentals[i].image = await handle(data.rentals[i].image);
    for (i = 0; i < data.japosts.length; i++) data.japosts[i].image = await handle(data.japosts[i].image);
    return data;
  }

  // ---------- Server lokal API ----------
  async function checkServer() {
    try {
      var ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
      var timer = setTimeout(function () { if (ctrl) ctrl.abort(); }, 1800);
      var res = await fetch('../api/health', { cache: 'no-store', signal: ctrl ? ctrl.signal : undefined });
      clearTimeout(timer);
      if (!res.ok) return false;
      var j = await res.json();
      return !!(j && j.ok && j.app === 'sjim-admin');
    } catch (e) { return false; }
  }
  async function apiJson(method, url, body) {
    var opts = { method: method, headers: { 'Accept': 'application/json', 'X-Sjim-Admin': '1' }, cache: 'no-store' };
    if (body !== undefined) { opts.headers['Content-Type'] = 'application/json'; opts.body = JSON.stringify(body); }
    var res;
    try { res = await fetch(url, opts); }
    catch (e) { throw new Error('Tidak bisa terhubung ke server lokal. Pastikan `node server.js` masih berjalan.'); }
    var json = null;
    try { json = await res.json(); } catch (e) {}
    if (!res.ok || !json || json.ok === false) throw new Error((json && json.error) || ('Server error ' + res.status));
    return json;
  }
  function apiGetData() { return apiJson('GET', '../api/data').then(function (r) { return r.data; }); }
  function apiSaveData(data) { return apiJson('POST', '../api/data', { data: data }); }
  function apiUpload(files) {
    var payload = [];
    for (var i = 0; i < files.length; i++) payload.push({ path: files[i].path, base64: files[i].base64 });
    return apiJson('POST', '../api/upload', { files: payload });
  }

  // ---------- GitHub API ----------
  async function ghRequest(gh, method, path, body) {
    var headers = {
      'Accept': 'application/vnd.github+json',
      'Authorization': 'Bearer ' + gh.token,
      'X-GitHub-Api-Version': '2022-11-28'
    };
    if (body !== undefined) headers['Content-Type'] = 'application/json';
    var url = 'https://api.github.com/repos/' + encodeURIComponent(gh.owner) + '/' + encodeURIComponent(gh.repo) + path;
    var res;
    try { res = await fetch(url, { method: method, headers: headers, body: body !== undefined ? JSON.stringify(body) : undefined, cache: 'no-store' }); }
    catch (e) { throw new Error('Tidak bisa terhubung ke GitHub. Periksa koneksi internet.'); }
    var text = await res.text();
    var json = null;
    try { json = text ? JSON.parse(text) : null; } catch (e) {}
    if (!res.ok) {
      var msg = (json && json.message) || ('GitHub error ' + res.status);
      if (res.status === 401) msg = 'Token GitHub tidak valid atau sudah kedaluwarsa. (' + msg + ')';
      else if (res.status === 403) msg = 'Akses ditolak. Pastikan token punya izin Contents: Read and write untuk repo ini. (' + msg + ')';
      else if (res.status === 404) msg = 'Repo/branch tidak ditemukan, atau token tidak punya akses ke repo ini. (' + msg + ')';
      else if (res.status === 409 || res.status === 422) msg = 'GitHub menolak update (' + msg + '). Biasanya branch baru saja berubah — muat ulang halaman lalu publish lagi.';
      var err = new Error(msg);
      err.status = res.status;
      throw err;
    }
    return json;
  }
  async function ghTest(gh) {
    var repo = await ghRequest(gh, 'GET', '');
    var ref = await ghRequest(gh, 'GET', '/git/ref/heads/' + encodeURIComponent(gh.branch));
    return {
      repo: repo.full_name || (gh.owner + '/' + gh.repo),
      branch: gh.branch,
      defaultBranch: repo.default_branch,
      commit: ref && ref.object ? ref.object.sha : '',
      priv: !!repo.private
    };
  }
  async function ghPublish(gh, files, message) {
    var ref = await ghRequest(gh, 'GET', '/git/ref/heads/' + encodeURIComponent(gh.branch));
    var parentSha = ref && ref.object && ref.object.sha;
    if (!parentSha) throw new Error('Commit terakhir branch tidak ditemukan.');
    var parent = await ghRequest(gh, 'GET', '/git/commits/' + parentSha);
    var entries = [];
    for (var i = 0; i < files.length; i++) {
      var b64 = await blobToBase64(files[i].blob);
      var blob = await ghRequest(gh, 'POST', '/git/blobs', { content: b64, encoding: 'base64' });
      entries.push({ path: files[i].path, mode: '100644', type: 'blob', sha: blob.sha });
    }
    var tree = await ghRequest(gh, 'POST', '/git/trees', { base_tree: parent.tree.sha, tree: entries });
    var commit = await ghRequest(gh, 'POST', '/git/commits', { message: message, tree: tree.sha, parents: [parentSha] });
    await ghRequest(gh, 'PATCH', '/git/refs/heads/' + encodeURIComponent(gh.branch), { sha: commit.sha, force: false });
    return { sha: commit.sha, count: files.length };
  }

  // ---------- DOM refs ----------
  var el = {};
  function grabEls() {
    el.login = $('loginScreen'); el.loginForm = $('loginForm'); el.loginPass = $('loginPass'); el.loginError = $('loginError');
    el.app = $('admApp'); el.nav = $('admNav'); el.side = $('admSide'); el.sideScrim = $('sideScrim'); el.menuBtn = $('menuBtn');
    el.viewTitle = $('viewTitle'); el.viewSub = $('viewSub'); el.content = $('admContent');
    el.btnSave = $('btnSave'); el.btnSaveLabel = $('btnSaveLabel'); el.dirtyPill = $('dirtyPill');
    el.modeChip = $('modeChip');
    el.drawer = $('drawer'); el.drawerOverlay = $('drawerOverlay'); el.drawerTitle = $('drawerTitle');
    el.drawerEyebrow = $('drawerEyebrow'); el.drawerBody = $('drawerBody'); el.drawerFoot = $('drawerFoot'); el.drawerClose = $('drawerClose');
    el.modal = $('modal'); el.modalCard = $('modalCard');
    el.toasts = $('toasts'); el.filePick = $('filePick');
  }

  // ---------- Toast ----------
  function toast(msg, type) {
    if (!el.toasts) return;
    var node = document.createElement('div');
    node.className = 'adm-toast' + (type === 'ok' ? ' is-ok' : type === 'err' ? ' is-err' : '');
    node.innerHTML = ico(type === 'ok' ? 'check' : type === 'err' ? 'alert' : 'info', 16) + '<span>' + esc(msg) + '</span>';
    el.toasts.appendChild(node);
    setTimeout(function () {
      node.classList.add('is-out');
      setTimeout(function () { if (node.parentNode) node.parentNode.removeChild(node); }, 230);
    }, type === 'err' ? 5600 : 3200);
  }

  // ---------- Modal (konfirmasi & prompt) ----------
  var modalResolve = null;
  function settleModal(value) {
    var fn = modalResolve;
    modalResolve = null;
    if (el.modal) { el.modal.hidden = true; el.modalCard.innerHTML = ''; }
    if (fn) fn(value);
  }
  function closeModalSilent() {
    if (modalResolve) { var fn = modalResolve; modalResolve = null; if (fn) fn(null); }
    if (el.modal) { el.modal.hidden = true; el.modalCard.innerHTML = ''; }
  }
  function uiConfirm(opts) {
    return new Promise(function (resolve) {
      closeModalSilent();
      modalResolve = resolve;
      el.modalCard.innerHTML =
        '<h3>' + esc(opts.title || 'Konfirmasi') + '</h3>' +
        '<p>' + esc(opts.text || '') + '</p>' +
        '<div class="adm-modal-actions">' +
          '<button type="button" class="adm-btn" data-m="cancel">' + esc(opts.cancelText || 'Batal') + '</button>' +
          '<button type="button" class="adm-btn ' + (opts.danger ? 'adm-btn--danger' : 'adm-btn--primary') + '" data-m="ok">' + esc(opts.confirmText || 'Ya, lanjutkan') + '</button>' +
        '</div>';
      el.modal.hidden = false;
      el.modalCard.querySelector('[data-m="cancel"]').addEventListener('click', function () { settleModal(false); });
      el.modalCard.querySelector('[data-m="ok"]').addEventListener('click', function () { settleModal(true); });
      setTimeout(function () { try { el.modalCard.querySelector('[data-m="ok"]').focus(); } catch (e) {} }, 30);
    });
  }
  function uiPrompt(opts) {
    return new Promise(function (resolve) {
      closeModalSilent();
      modalResolve = resolve;
      el.modalCard.innerHTML =
        '<h3>' + esc(opts.title || 'Input') + '</h3>' +
        (opts.text ? '<p>' + esc(opts.text) + '</p>' : '') +
        '<label class="adm-field"><span>' + esc(opts.label || 'Nilai') + '</span>' +
        '<input type="text" id="modalPromptInput" value="' + esc(opts.value || '') + '" placeholder="' + esc(opts.placeholder || '') + '"></label>' +
        '<div class="adm-modal-actions">' +
          '<button type="button" class="adm-btn" data-m="cancel">Batal</button>' +
          '<button type="button" class="adm-btn adm-btn--primary" data-m="ok">' + esc(opts.confirmText || 'OK') + '</button>' +
        '</div>';
      el.modal.hidden = false;
      var input = el.modalCard.querySelector('#modalPromptInput');
      var ok = function () { settleModal(String(input.value || '')); };
      el.modalCard.querySelector('[data-m="cancel"]').addEventListener('click', function () { settleModal(null); });
      el.modalCard.querySelector('[data-m="ok"]').addEventListener('click', ok);
      input.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); ok(); } });
      setTimeout(function () { try { input.focus(); input.select(); } catch (e) {} }, 30);
    });
  }

  // ---------- Drawer ----------
  function openDrawer(opts) {
    el.drawerEyebrow.textContent = opts.eyebrow || '';
    el.drawerTitle.textContent = opts.title || '';
    el.drawerBody.innerHTML = opts.body || '';
    el.drawerFoot.innerHTML = opts.foot || '';
    el.drawerOverlay.hidden = false;
    el.drawer.hidden = false;
    state.drawerOpen = true;
    document.body.style.overflow = 'hidden';
    document.body.classList.add('adm-drawer-open');
    el.drawerBody.scrollTop = 0;
    if (typeof opts.onMount === 'function') opts.onMount(el.drawerBody, el.drawerFoot);
    setTimeout(function () {
      try {
        var first = el.drawerBody.querySelector('input:not([type="hidden"]):not([type="checkbox"]), select, textarea');
        if (first) first.focus();
      } catch (e) {}
    }, 40);
  }
  function closeDrawer() {
    el.drawer.hidden = true;
    el.drawerOverlay.hidden = true;
    state.drawerOpen = false;
    document.body.style.overflow = '';
    document.body.classList.remove('adm-drawer-open');
    el.drawerBody.innerHTML = '';
    el.drawerFoot.innerHTML = '';
  }

  // ---------- File picker gambar ----------
  function pickFile(multiple, cb) {
    el.filePick.value = '';
    el.filePick.multiple = !!multiple;
    el.filePick.onchange = function () {
      var files = Array.prototype.slice.call(el.filePick.files || []);
      el.filePick.onchange = null;
      if (cb) cb(multiple ? files : files[0], files);
    };
    el.filePick.click();
  }
  function shorten(s) {
    s = String(s || '');
    if (s.indexOf('data:') === 0) return 'Gambar tersimpan di browser (data URL)';
    return s.length > 64 ? '…' + s.slice(-60) : s;
  }
  function pickerHTML(field, value, ruleKey) {
    var rule = IMG_RULES[ruleKey];
    var src = imageSrc(value);
    return '<div class="adm-imgpick" data-picker="' + field + '" data-rule="' + ruleKey + '">' +
      '<div class="adm-imgpick-preview ' + rule.aspect + (src ? '' : ' is-empty') + '">' +
        '<img alt="" src="' + esc(src) + '">' +
        '<span class="adm-imgpick-empty">Belum ada gambar</span>' +
      '</div>' +
      '<input type="hidden" data-f="' + field + '" value="' + esc(value || '') + '">' +
      '<div class="adm-imgpick-actions">' +
        '<button type="button" class="adm-btn adm-btn--sm" data-pick="choose">' + ico('upload', 14) + ' <span data-pick-label>' + (src ? 'Ganti gambar' : 'Pilih gambar') + '</span></button>' +
        '<button type="button" class="adm-btn adm-btn--sm adm-btn--ghost" data-pick="clear">Hapus</button>' +
      '</div>' +
      '<p class="adm-imgpick-path" data-pick-path>' + (value ? esc(shorten(value)) : 'Otomatis diubah ke WebP ' + rule.w + '×' + rule.h + ' px') + '</p>' +
    '</div>';
  }
  function bindPicker(root, field, ruleKey, onChange) {
    var box = root.querySelector('[data-picker="' + field + '"]');
    if (!box) return;
    var rule = IMG_RULES[ruleKey];
    var hidden = box.querySelector('input[type="hidden"]');
    var preview = box.querySelector('.adm-imgpick-preview');
    var img = preview.querySelector('img');
    var label = box.querySelector('[data-pick-label]');
    var pathText = box.querySelector('[data-pick-path]');
    function setValue(val) {
      hidden.value = val || '';
      var src = imageSrc(val);
      if (src) { img.src = src; preview.classList.remove('is-empty'); }
      else { img.removeAttribute('src'); preview.classList.add('is-empty'); }
      label.textContent = src ? 'Ganti gambar' : 'Pilih gambar';
      pathText.textContent = val ? shorten(val) : 'Otomatis diubah ke WebP ' + rule.w + '×' + rule.h + ' px';
      if (typeof onChange === 'function') onChange(val || '');
    }
    box.querySelector('[data-pick="choose"]').addEventListener('click', function () {
      pickFile(false, async function (file) {
        if (!file) return;
        try {
          toast('Memproses gambar…');
          var res = await processImage(file, rule);
          setValue(makeImageValue(res, rule));
          toast('Gambar siap (' + rule.w + '×' + rule.h + ').', 'ok');
        } catch (err) { toast(err.message || 'Gagal memproses gambar.', 'err'); }
      });
    });
    box.querySelector('[data-pick="clear"]').addEventListener('click', function () { setValue(''); });
  }
  function readField(root, name) {
    var node = root.querySelector('[data-f="' + name + '"]');
    if (!node) return '';
    if (node.type === 'checkbox') return node.checked;
    return node.value;
  }

  // ---------- Mode & chrome ----------
  function isDirty() { return !!state.data && JSON.stringify(state.data) !== state.base; }
  function detectMode() {
    state.mode = state.gh.token ? 'github' : (state.serverAvailable ? 'server' : 'local');
  }
  function saveButtonText() {
    if (state.mode === 'github') return 'Publish ke GitHub';
    if (state.mode === 'server') return 'Simpan ke Server';
    return 'Simpan di Browser';
  }
  function modeInfo() {
    if (state.mode === 'github') return { cls: 'is-github', label: 'GitHub → ' + state.gh.owner + '/' + state.gh.repo + ' (' + state.gh.branch + ')' };
    if (state.mode === 'server') return { cls: 'is-server', label: 'Server lokal — tersimpan ke js/data.js' };
    return { cls: '', label: 'Browser lokal — belum dipublikasikan' };
  }
  function updateChrome() {
    if (!state.data) return;
    var mi = modeInfo();
    if (el.modeChip) {
      el.modeChip.className = 'adm-mode ' + mi.cls;
      var sp = el.modeChip.querySelector('span');
      if (sp) sp.textContent = mi.label;
    }
    if (el.btnSaveLabel) el.btnSaveLabel.textContent = state.busy ? 'Menyimpan…' : saveButtonText();
    if (el.btnSave) {
      el.btnSave.disabled = state.busy || !isDirty();
      el.btnSave.classList.toggle('is-busy', state.busy);
    }
    if (el.dirtyPill) el.dirtyPill.hidden = !isDirty();
    var counts = {
      products: state.data.products.length, banners: state.data.banners.length,
      categories: state.data.categories.length, rentals: state.data.rentals.length,
      japosts: state.data.japosts.length, groups: state.data.groups.length
    };
    Array.prototype.forEach.call(document.querySelectorAll('[data-count]'), function (n) {
      var k = n.getAttribute('data-count');
      n.textContent = counts[k] == null ? '' : counts[k];
    });
  }
  function refresh() {
    // Gambar ulang tampilan saat data berubah dari modal/drawer (scroll dipertahankan).
    renderView(true);
  }
  function overrideNoticeHTML() {
    if (!state.overrideActive || state.mode === 'local') return '';
    return '<div class="adm-callout is-warn" style="margin-bottom:16px">' + ico('alert', 16) +
      '<div><b>Browser ini masih menyimpan salinan localStorage</b> yang menimpa <code>js/data.js</code> saat situs dibuka di browser ini. Klik <b>' +
      esc(saveButtonText()) + '</b> di kanan atas untuk menyimpan data editor sekaligus menghapus salinan tersebut, atau buang lewat menu <b>Pengaturan</b>.</div></div>';
  }

  // ---------- Navigasi / view ----------
  var VIEW_META = {
    dashboard: { title: 'Dashboard', sub: 'Ringkasan toko & status publikasi' },
    produk: { title: 'Produk / Stock Akun', sub: 'Kelola akun, harga, spesifikasi, dan gambar' },
    banner: { title: 'Banner', sub: 'Slider promo di bagian atas beranda' },
    kategori: { title: 'Kategori Game', sub: 'Kartu game di beranda & filter stock' },
    rental: { title: 'Rental Akun', sub: 'Daftar akun sewaan' },
    japost: { title: 'Japost', sub: 'Daftar akun titip jual' },
    grup: { title: 'Grup & Komunitas', sub: 'Daftar link grup di halaman #/grup' },
    pengaturan: { title: 'Pengaturan', sub: 'Info toko, WhatsApp, GitHub, dan data' }
  };
  var VIEW_RENDER = {};
  var VIEW_BIND = {};
  function currentViewFromHash() {
    var h = (location.hash || '').replace(/^#\/?/, '').split('?')[0];
    return VIEW_META[h] ? h : 'dashboard';
  }
  function closeSideMenu() { document.body.classList.remove('adm-menu-open'); }
  function navigate(view) {
    if (!VIEW_META[view]) view = 'dashboard';
    closeSideMenu();
    if (currentViewFromHash() === view) {
      state.view = view;
      renderView();
    } else {
      location.hash = '#/' + view;
    }
  }
  function renderView(keepScroll) {
    if (!state.data) return;
    state.view = currentViewFromHash();
    var meta = VIEW_META[state.view];
    el.viewTitle.textContent = meta.title;
    el.viewSub.textContent = meta.sub;
    Array.prototype.forEach.call(el.nav.querySelectorAll('button[data-view]'), function (b) {
      b.classList.toggle('active', b.getAttribute('data-view') === state.view);
    });
    var fn = VIEW_RENDER[state.view];
    if (el.content) el.content.innerHTML = (fn ? fn() : '');
    var binder = VIEW_BIND[state.view];
    if (binder) binder();
    updateChrome();
    if (!keepScroll) window.scrollTo(0, 0);
  }

  // ---------- Login ----------
  function isAuthed() {
    try { return sessionStorage.getItem(SS_AUTH) === '1'; } catch (e) { return false; }
  }
  function showLogin() {
    el.login.hidden = false;
    el.app.hidden = true;
    el.loginError.hidden = true;
    setTimeout(function () { try { el.loginPass.focus(); } catch (e) {} }, 60);
  }
  function onLoginSubmit(e) {
    e.preventDefault();
    var pass = el.loginPass.value;
    if (pass === ADMIN_PASSWORD) {
      try { sessionStorage.setItem(SS_AUTH, '1'); } catch (err) {}
      el.loginPass.value = '';
      el.loginError.hidden = true;
      el.login.hidden = true;
      el.app.hidden = false;
      bootApp();
    } else {
      el.loginError.hidden = false;
      el.loginPass.select();
    }
  }

  // ======================================================================
  //  VIEWS
  // ======================================================================

  // ---------- Dashboard ----------
  VIEW_RENDER.dashboard = function () {
    var d = state.data;
    var total = d.products.length;
    var available = d.products.filter(function (p) { return !p.sold; });
    var sold = total - available.length;
    var stockValue = available.reduce(function (a, p) { return a + finalPrice(p); }, 0);
    var cfg = d.config;
    var waDigits = String(cfg.waNumber || '').replace(/\D/g, '');
    var waPlaceholder = !waDigits || waDigits === '6281234567890';

    var checks = [];
    if (state.mode === 'github') {
      checks.push('<li><span class="dot ok"></span><div><b>Publikasi GitHub aktif.</b> Data disimpan sebagai commit ke <code>' + esc(state.gh.owner + '/' + state.gh.repo) + '@' + esc(state.gh.branch) + '</code>. GitHub Pages butuh ±1 menit untuk update.</div></li>');
    } else if (state.mode === 'server') {
      checks.push('<li><span class="dot ok"></span><div><b>Server lokal aktif.</b> Tombol Simpan menulis langsung ke <code>js/data.js</code> + upload gambar ke <code>assets/img/</code>. Setelah itu <code>git push</code> agar live.</div></li>');
    } else {
      checks.push('<li><span class="dot warn"></span><div><b>Mode browser lokal.</b> Perubahan hanya tersimpan di browser ini. Jalankan <code>node server.js</code> atau hubungkan GitHub di Pengaturan agar perubahan masuk ke situs.</div></li>');
    }
    if (waPlaceholder) {
      checks.push('<li><span class="dot warn"></span><div><b>Nomor WhatsApp masih placeholder</b> (<code>6281234567890</code>). Ganti di <b>Pengaturan → Info Toko &amp; WhatsApp</b>.</div></li>');
    } else {
      checks.push('<li><span class="dot ok"></span><div>Nomor WhatsApp utama: <code>' + esc(cfg.waNumber) + '</code>.</div></li>');
    }
    var noImage = d.products.filter(function (p) { return !p.image; }).length;
    if (noImage) checks.push('<li><span class="dot warn"></span><div><b>' + noImage + ' produk tanpa gambar utama.</b> Lengkapi lewat menu Produk.</div></li>');
    checks.push('<li><span class="dot' + (d.rentals.length ? ' ok' : '') + '"></span><div><b>Rental:</b> ' + d.rentals.length + ' item · <b>Japost:</b> ' + d.japosts.length + ' item.' + (d.rentals.length ? '' : ' Halaman Rental masih menampilkan empty state.') + '</div></li>');
    checks.push('<li><span class="dot ok"></span><div>Aset gambar tersimpan lokal di <code>assets/img/</code> (tidak bergantung layanan luar).</div></li>');

    function stat(cls, icon, label, value, sub) {
      return '<div class="adm-stat ' + cls + '"><span class="adm-stat-ico">' + ico(icon, 18) + '</span>' +
        '<div class="adm-stat-label">' + label + '</div><div class="adm-stat-value">' + value + '</div><div class="adm-stat-sub">' + sub + '</div></div>';
    }

    return overrideNoticeHTML() +
      '<div class="adm-stats">' +
        stat('', 'box', 'Total Produk', String(total), available.length + ' tersedia · ' + sold + ' terjual') +
        stat('is-success', 'star', 'Estimasi Nilai Stock', esc(fmt(stockValue)), 'Dari ' + available.length + ' akun tersedia') +
        stat('is-amber', 'image', 'Banner', String(d.banners.length), d.categories.length + ' kategori game') +
        stat('is-amber', 'users', 'Grup & Komunitas', String(d.groups.length), 'Tampil di halaman #/grup') +
        stat('', 'clock', 'Rental / Japost', d.rentals.length + ' / ' + d.japosts.length, 'Item di halaman Rental & Japost') +
      '</div>' +
      '<div class="adm-grid-2">' +
        '<section class="adm-card"><div class="adm-card-head"><div><h2>Status &amp; Checklist</h2><p>Hal yang perlu diperhatikan sebelum publish</p></div></div>' +
          '<div class="adm-card-body"><ul class="adm-check">' + checks.join('') + '</ul></div></section>' +
        '<section class="adm-card"><div class="adm-card-head"><div><h2>Aksi Cepat</h2><p>Sering dipakai saat update toko</p></div></div>' +
          '<div class="adm-card-body">' +
            '<div class="adm-btn-row">' +
              '<button type="button" class="adm-btn adm-btn--primary" data-act="add-product">' + ico('plus', 16) + ' Tambah Produk</button>' +
              '<button type="button" class="adm-btn" data-go="banner">' + ico('image', 16) + ' Kelola Banner</button>' +
              '<button type="button" class="adm-btn" data-go="kategori">' + ico('box', 16) + ' Kategori Game</button>' +
              '<button type="button" class="adm-btn" data-go="pengaturan">' + ico('settings', 16) + ' Pengaturan</button>' +
            '</div>' +
            '<div class="adm-divider"></div>' +
            '<div class="adm-callout">' + ico('info', 16) + '<div>Gambar produk/banner yang di-upload otomatis dipotong &amp; dikompres ke <b>WebP</b> di browser, lalu disimpan ke <code>assets/img/</code> saat kamu klik <b>' + esc(saveButtonText()) + '</b>.</div></div>' +
          '</div></section>' +
      '</div>';
  };

  // ---------- Produk ----------
  var PRODUK_PER_PAGE = 10;
  function gameLabels() {
    var labels = [];
    state.data.categories.forEach(function (c) { if (c.label && labels.indexOf(c.label) === -1) labels.push(c.label); });
    state.data.products.forEach(function (p) { if (p.game && labels.indexOf(p.game) === -1) labels.push(p.game); });
    state.data.rentals.concat(state.data.japosts).forEach(function (it) { if (it.game && labels.indexOf(it.game) === -1) labels.push(it.game); });
    return labels;
  }
  function gameSelectHTML(selected, idAttr) {
    var labels = gameLabels();
    if (selected && labels.indexOf(selected) === -1) labels.push(selected);
    return '<select ' + (idAttr || 'data-f="game"') + '>' + labels.map(function (g) {
      return '<option value="' + esc(g) + '"' + (g === selected ? ' selected' : '') + '>' + esc(g) + '</option>';
    }).join('') + '</select>';
  }
  function findProduct(id) {
    var list = state.data.products;
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }
  function filteredProducts() {
    var f = state.filters;
    var q = trim(f.produkSearch).toLowerCase();
    return state.data.products.filter(function (p) {
      if (f.produkGame && p.game !== f.produkGame) return false;
      if (f.produkStatus === 'ready' && p.sold) return false;
      if (f.produkStatus === 'sold' && !p.sold) return false;
      if (!q) return true;
      var hay = [p.name, p.game, p.badge, p.id, (p.specs || []).join(' ')].join(' ').toLowerCase();
      return hay.indexOf(q) !== -1;
    });
  }
  function produkRowHTML(p) {
    var off = discountPct(p);
    var f = finalPrice(p);
    return '<tr>' +
      '<td><div class="adm-prod"><span class="adm-thumb">' +
        (p.image ? '<img src="' + esc(imageSrc(p.image)) + '" alt="" loading="lazy">' : '') + '</span>' +
        '<div><div class="adm-prod-name">' + esc(p.name) + '</div>' +
        '<div class="adm-prod-sub">' + esc((p.specs || []).join(' • ') || 'Tanpa spesifikasi') + '</div></div></div></td>' +
      '<td><span class="adm-pill adm-pill--game">' + esc(p.game || '—') + '</span></td>' +
      '<td>' + (p.badge ? '<span class="adm-pill adm-pill--badge">' + esc(p.badge) + '</span>' : '<span class="adm-pill adm-pill--muted">—</span>') + '</td>' +
      '<td>' + (f < p.price ? '<span class="adm-price-old">' + fmt(p.price) + '</span>' : '') +
        '<span class="adm-price-now">' + fmt(f) + '</span>' + (off ? '<span class="adm-price-off">-' + off + '%</span>' : '') + '</td>' +
      '<td><button type="button" class="adm-pill ' + (p.sold ? 'adm-pill--sold' : 'adm-pill--ready') + '" data-act="sold-product" data-id="' + esc(p.id) + '" title="Klik untuk ubah status terjual/tersedia">' + (p.sold ? 'Terjual' : 'Tersedia') + '</button></td>' +
      '<td class="col-actions">' +
        '<button type="button" class="adm-icon-btn" data-act="edit-product" data-id="' + esc(p.id) + '" title="Edit produk" aria-label="Edit produk">' + ico('edit', 16) + '</button>' +
        '<button type="button" class="adm-icon-btn" data-act="dup-product" data-id="' + esc(p.id) + '" title="Duplikat produk" aria-label="Duplikat produk">' + ico('copy', 16) + '</button>' +
        '<button type="button" class="adm-icon-btn is-danger" data-act="del-product" data-id="' + esc(p.id) + '" title="Hapus produk" aria-label="Hapus produk">' + ico('trash', 16) + '</button>' +
      '</td></tr>';
  }
  function produkRegionHTML() {
    var list = filteredProducts();
    var totalPages = Math.max(1, Math.ceil(list.length / PRODUK_PER_PAGE));
    if (state.filters.produkPage > totalPages) state.filters.produkPage = totalPages;
    if (state.filters.produkPage < 1) state.filters.produkPage = 1;
    var page = state.filters.produkPage;
    var items = list.slice((page - 1) * PRODUK_PER_PAGE, page * PRODUK_PER_PAGE);
    if (!list.length) {
      return '<div class="adm-empty">' + ico('box', 26) + '<b>Tidak ada produk yang cocok</b><p>Coba ubah kata kunci / filter, atau tambahkan produk baru.</p>' +
        '<button type="button" class="adm-btn adm-btn--primary" data-act="add-product">' + ico('plus', 16) + ' Tambah Produk</button></div>';
    }
    return '<div class="adm-table-wrap"><table class="adm-table"><thead><tr>' +
        '<th>Produk</th><th>Game</th><th>Badge</th><th>Harga</th><th>Status</th><th class="col-actions">Aksi</th>' +
      '</tr></thead><tbody>' + items.map(produkRowHTML).join('') + '</tbody></table></div>' +
      '<div class="adm-pager">' +
        '<button type="button" class="adm-btn adm-btn--sm" data-act="page-produk" data-page="' + (page - 1) + '"' + (page <= 1 ? ' disabled' : '') + '>' + ico('chevronLeft', 14) + ' Sebelumnya</button>' +
        '<span>Halaman ' + page + ' / ' + totalPages + ' · ' + list.length + ' produk</span>' +
        '<button type="button" class="adm-btn adm-btn--sm" data-act="page-produk" data-page="' + (page + 1) + '"' + (page >= totalPages ? ' disabled' : '') + '>Berikutnya ' + ico('chevronRight', 14) + '</button>' +
      '</div>';
  }
  function paintProdukRegion() {
    var region = $('produkRegion');
    if (region) region.innerHTML = produkRegionHTML();
  }
  VIEW_RENDER.produk = function () {
    var f = state.filters;
    var gameOpts = '<option value="">Semua game</option>' + gameLabels().map(function (g) {
      return '<option value="' + esc(g) + '"' + (g === f.produkGame ? ' selected' : '') + '>' + esc(g) + '</option>';
    }).join('');
    var statusOpts = [['', 'Semua status'], ['ready', 'Tersedia'], ['sold', 'Terjual']].map(function (s) {
      return '<option value="' + s[0] + '"' + (s[0] === f.produkStatus ? ' selected' : '') + '>' + s[1] + '</option>';
    }).join('');
    return overrideNoticeHTML() +
      '<div class="adm-toolbar">' +
        '<div class="adm-search">' + ico('search', 15) +
          '<input type="text" id="produkSearch" placeholder="Cari nama, spesifikasi, game…" value="' + esc(f.produkSearch) + '" autocomplete="off" aria-label="Cari produk">' +
        '</div>' +
        '<select id="produkGame" aria-label="Filter game">' + gameOpts + '</select>' +
        '<select id="produkStatus" aria-label="Filter status">' + statusOpts + '</select>' +
        '<span class="adm-spacer"></span>' +
        '<button type="button" class="adm-btn adm-btn--primary" data-act="add-product">' + ico('plus', 16) + ' Tambah Produk</button>' +
      '</div>' +
      '<div id="produkRegion">' + produkRegionHTML() + '</div>';
  };

  // ---------- Banner ----------
  VIEW_RENDER.banner = function () {
    var items = state.data.banners;
    var body;
    if (items.length) {
      body = '<div class="adm-cards">' + items.map(function (b, i) {
        return '<article class="adm-media-card">' +
          '<div class="adm-media-preview">' + (b.image ? '<img src="' + esc(imageSrc(b.image)) + '" alt="" loading="lazy">' : '') + '</div>' +
          '<div class="adm-media-body"><b>' + esc(b.alt || 'Banner ' + (i + 1)) + '</b><span>ID: ' + esc(b.id) + ' · Urutan #' + (i + 1) + '</span></div>' +
          '<div class="adm-media-foot"><span class="adm-pill adm-pill--muted">' + esc(shorten(b.image || '—')) + '</span><span>' +
            '<button type="button" class="adm-icon-btn" data-act="edit-banner" data-id="' + esc(b.id) + '" title="Edit banner" aria-label="Edit banner">' + ico('edit', 16) + '</button>' +
            '<button type="button" class="adm-icon-btn is-danger" data-act="del-banner" data-id="' + esc(b.id) + '" title="Hapus banner" aria-label="Hapus banner">' + ico('trash', 16) + '</button>' +
          '</span></div></article>';
      }).join('') + '</div>';
    } else {
      body = '<div class="adm-empty">' + ico('image', 26) + '<b>Belum ada banner</b><p>Tambahkan banner promo untuk slider di beranda (disarankan 1200×400 px).</p>' +
        '<button type="button" class="adm-btn adm-btn--primary" data-act="add-banner">' + ico('plus', 16) + ' Tambah Banner</button></div>';
    }
    return overrideNoticeHTML() +
      '<div class="adm-callout" style="margin-bottom:16px">' + ico('info', 16) +
        '<div>Banner tampil sebagai <b>slider otomatis</b> di atas beranda. Rasio disarankan <b>3:1</b> (1200×400 px); gambar yang di-upload otomatis dipotong &amp; dikompres ke WebP.</div></div>' +
      '<div class="adm-toolbar"><span class="adm-count-note">' + items.length + ' banner</span><span class="adm-spacer"></span>' +
        '<button type="button" class="adm-btn adm-btn--primary" data-act="add-banner">' + ico('plus', 16) + ' Tambah Banner</button></div>' +
      body;
  };

  // ---------- Kategori Game ----------
  VIEW_RENDER.kategori = function () {
    var items = state.data.categories;
    var body;
    if (items.length) {
      body = '<div class="adm-cards">' + items.map(function (c) {
        var count = state.data.products.filter(function (p) { return p.game === c.label; }).length;
        return '<article class="adm-media-card">' +
          '<div class="adm-media-preview is-square">' + (c.image ? '<img src="' + esc(imageSrc(c.image)) + '" alt="" loading="lazy">' : '') + '</div>' +
          '<div class="adm-media-body"><b>' + esc(c.label) + '</b><span>ID: <code class="code">' + esc(c.id) + '</code> · slug: ' + esc(c.slug) + '</span></div>' +
          '<div class="adm-media-foot"><span class="adm-pill adm-pill--game">' + count + ' produk</span><span>' +
            '<button type="button" class="adm-icon-btn" data-act="edit-kategori" data-id="' + esc(c.id) + '" title="Edit kategori" aria-label="Edit kategori">' + ico('edit', 16) + '</button>' +
            '<button type="button" class="adm-icon-btn is-danger" data-act="del-kategori" data-id="' + esc(c.id) + '" title="Hapus kategori" aria-label="Hapus kategori">' + ico('trash', 16) + '</button>' +
          '</span></div></article>';
      }).join('') + '</div>';
    } else {
      body = '<div class="adm-empty">' + ico('box', 26) + '<b>Belum ada kategori</b><p>Tambahkan kategori game (Free Fire, Mobile Legends, ROBLOX, dll).</p>' +
        '<button type="button" class="adm-btn adm-btn--primary" data-act="add-kategori">' + ico('plus', 16) + ' Tambah Kategori</button></div>';
    }
    return overrideNoticeHTML() +
      '<div class="adm-callout" style="margin-bottom:16px">' + ico('info', 16) +
        '<div>Kategori tampil di panel <b>Pilih Game Favoritmu</b> di beranda, filter chip Stock Akun, dan halaman <code>#/kategori/&lt;id&gt;</code>. Label kategori harus sama dengan field <b>Game</b> pada produk agar produknya muncul di kategori tersebut.</div></div>' +
      '<div class="adm-toolbar"><span class="adm-count-note">' + items.length + ' kategori</span><span class="adm-spacer"></span>' +
        '<button type="button" class="adm-btn adm-btn--primary" data-act="add-kategori">' + ico('plus', 16) + ' Tambah Kategori</button></div>' +
      body;
  };

  // ---------- Grup ----------
  function isInternalUrl(url) { return String(url || '').charAt(0) === '#'; }
  VIEW_RENDER.grup = function () {
    var items = state.data.groups;
    var body;
    if (items.length) {
      body = '<div class="adm-table-wrap"><table class="adm-table"><thead><tr>' +
          '<th>Grup</th><th>Link / Tujuan</th><th>Tipe</th><th class="col-actions">Aksi</th></tr></thead><tbody>' +
        items.map(function (g) {
          var internal = isInternalUrl(g.url);
          return '<tr>' +
            '<td><div class="adm-prod"><span class="adm-thumb adm-thumb--sq"><img src="' + esc(imageSrc(g.image || 'assets/img/group-icon.png')) + '" alt="" loading="lazy"></span>' +
              '<div><div class="adm-prod-name">' + esc(g.name) + '</div><div class="adm-prod-sub">ID: ' + esc(g.id) + '</div></div></div></td>' +
            '<td style="max-width:360px"><div class="adm-prod-sub" style="max-width:360px;-webkit-line-clamp:2;overflow-wrap:anywhere">' + esc(g.url) + '</div></td>' +
            '<td><span class="adm-pill ' + (internal ? 'adm-pill--game' : 'adm-pill--muted') + '">' + (internal ? 'Internal' : 'Eksternal') + '</span></td>' +
            '<td class="col-actions">' +
              '<button type="button" class="adm-icon-btn" data-act="edit-grup" data-id="' + esc(g.id) + '" title="Edit grup" aria-label="Edit grup">' + ico('edit', 16) + '</button>' +
              '<button type="button" class="adm-icon-btn is-danger" data-act="del-grup" data-id="' + esc(g.id) + '" title="Hapus grup" aria-label="Hapus grup">' + ico('trash', 16) + '</button>' +
            '</td></tr>';
        }).join('') + '</tbody></table></div>';
    } else {
      body = '<div class="adm-empty">' + ico('users', 26) + '<b>Belum ada grup</b><p>Tambahkan link grup WhatsApp, TikTok, atau halaman internal.</p>' +
        '<button type="button" class="adm-btn adm-btn--primary" data-act="add-grup">' + ico('plus', 16) + ' Tambah Grup</button></div>';
    }
    return overrideNoticeHTML() +
      '<div class="adm-callout" style="margin-bottom:16px">' + ico('info', 16) +
        '<div>Daftar ini tampil di halaman <code>#/grup</code>. Isi URL dengan <code>https://…</code> untuk link luar (buka tab baru), atau <code>#/stock-akun</code> untuk halaman internal situs.</div></div>' +
      '<div class="adm-toolbar"><span class="adm-count-note">' + items.length + ' grup</span><span class="adm-spacer"></span>' +
        '<button type="button" class="adm-btn adm-btn--primary" data-act="add-grup">' + ico('plus', 16) + ' Tambah Grup</button></div>' +
      body;
  };

  // ---------- Rental ----------
  VIEW_RENDER.rental = function () {
    var items = state.data.rentals;
    var body;
    if (items.length) {
      body = '<div class="adm-table-wrap"><table class="adm-table"><thead><tr>' +
          '<th>Akun Rental</th><th>Game</th><th>Harga</th><th>Status</th><th class="col-actions">Aksi</th></tr></thead><tbody>' +
        items.map(function (r, i) {
          return '<tr>' +
            '<td><div class="adm-prod"><span class="adm-thumb">' + (r.image ? '<img src="' + esc(imageSrc(r.image)) + '" alt="" loading="lazy">' : '') + '</span>' +
              '<div><div class="adm-prod-name">' + esc(r.name) + '</div><div class="adm-prod-sub">ID: ' + esc(r.id) + '</div></div></div></td>' +
            '<td><span class="adm-pill adm-pill--game">' + esc(r.game || '—') + '</span></td>' +
            '<td><span class="adm-price-now">' + fmt(r.price) + '</span><span class="adm-prod-sub"> / hari</span></td>' +
            '<td><span class="adm-pill ' + (r.booking ? 'adm-pill--amber' : 'adm-pill--ready') + '">' + (r.booking ? 'Booking' : 'Siap disewa') + '</span></td>' +
            '<td class="col-actions">' +
              '<button type="button" class="adm-icon-btn" data-act="edit-rental" data-id="' + esc(r.id) + '" title="Edit rental" aria-label="Edit rental">' + ico('edit', 16) + '</button>' +
              '<button type="button" class="adm-icon-btn is-danger" data-act="del-rental" data-id="' + esc(r.id) + '" title="Hapus rental" aria-label="Hapus rental">' + ico('trash', 16) + '</button>' +
            '</td></tr>';
        }).join('') + '</tbody></table></div>';
    } else {
      body = '<div class="adm-empty">' + ico('clock', 26) + '<b>Belum ada rental</b><p>Halaman Rental saat ini menampilkan "Belum ada rental di kategori ini." Tambahkan item agar daftar rental muncul.</p>' +
        '<button type="button" class="adm-btn adm-btn--primary" data-act="add-rental">' + ico('plus', 16) + ' Tambah Rental</button></div>';
    }
    return overrideNoticeHTML() +
      '<div class="adm-callout" style="margin-bottom:16px">' + ico('info', 16) +
        '<div>Item tampil di halaman <code>#/rental</code> (bisa difilter per game &amp; status) dan di tab <b>Rental</b> halaman kategori sesuai field Game. Harga ditampilkan per hari (label "/ hari" hanya di admin).</div></div>' +
      '<div class="adm-toolbar"><span class="adm-count-note">' + items.length + ' rental</span><span class="adm-spacer"></span>' +
        '<button type="button" class="adm-btn adm-btn--primary" data-act="add-rental">' + ico('plus', 16) + ' Tambah Rental</button></div>' +
      body;
  };

  // ---------- Japost ----------
  VIEW_RENDER.japost = function () {
    var items = state.data.japosts;
    var body;
    if (items.length) {
      body = '<div class="adm-table-wrap"><table class="adm-table"><thead><tr>' +
          '<th>Akun Japost</th><th>Game</th><th>Harga</th><th class="col-actions">Aksi</th></tr></thead><tbody>' +
        items.map(function (j) {
          return '<tr>' +
            '<td><div class="adm-prod"><span class="adm-thumb">' + (j.image ? '<img src="' + esc(imageSrc(j.image)) + '" alt="" loading="lazy">' : '') + '</span>' +
              '<div><div class="adm-prod-name">' + esc(j.name) + '</div><div class="adm-prod-sub">ID: ' + esc(j.id) + '</div></div></div></td>' +
            '<td><span class="adm-pill adm-pill--game">' + esc(j.game || '—') + '</span></td>' +
            '<td>' + (j.price ? '<span class="adm-price-now">' + fmt(j.price) + '</span>' : '<span class="adm-prod-sub">' + esc(j.priceLabel || 'Hubungi admin') + '</span>') + '</td>' +
            '<td class="col-actions">' +
              '<button type="button" class="adm-icon-btn" data-act="edit-japost" data-id="' + esc(j.id) + '" title="Edit japost" aria-label="Edit japost">' + ico('edit', 16) + '</button>' +
              '<button type="button" class="adm-icon-btn is-danger" data-act="del-japost" data-id="' + esc(j.id) + '" title="Hapus japost" aria-label="Hapus japost">' + ico('trash', 16) + '</button>' +
            '</td></tr>';
        }).join('') + '</tbody></table></div>';
    } else {
      body = '<div class="adm-empty">' + ico('fileText', 26) + '<b>Belum ada Japost</b><p>Halaman Japost saat ini menampilkan "Belum ada Japost". Tambahkan item agar daftar japost muncul.</p>' +
        '<button type="button" class="adm-btn adm-btn--primary" data-act="add-japost">' + ico('plus', 16) + ' Tambah Japost</button></div>';
    }
    return overrideNoticeHTML() +
      '<div class="adm-callout" style="margin-bottom:16px">' + ico('info', 16) +
        '<div>Item tampil di halaman <code>#/japost</code> (bisa dicari &amp; difilter game) dan di tab <b>Japost</b> halaman kategori sesuai field Game.</div></div>' +
      '<div class="adm-toolbar"><span class="adm-count-note">' + items.length + ' japost</span><span class="adm-spacer"></span>' +
        '<button type="button" class="adm-btn adm-btn--primary" data-act="add-japost">' + ico('plus', 16) + ' Tambah Japost</button></div>' +
      body;
  };

  // ---------- Pengaturan ----------
  function modePillHTML() {
    if (state.mode === 'github') return '<span class="adm-pill adm-pill--game">GitHub</span>';
    if (state.mode === 'server') return '<span class="adm-pill adm-pill--ready">Server Lokal</span>';
    return '<span class="adm-pill adm-pill--amber">Browser Lokal</span>';
  }
  function modeExplanationHTML() {
    if (state.mode === 'github') {
      return '<div class="adm-callout is-ok">' + ico('check', 16) +
        '<div><b>Terhubung ke GitHub.</b> Tombol <b>Publish ke GitHub</b> membuat 1 commit berisi <code>js/data.js</code> + gambar baru ke <code>' +
        esc(state.gh.owner + '/' + state.gh.repo) + '@' + esc(state.gh.branch) + '</code>. GitHub Pages butuh ±1 menit untuk update.</div></div>';
    }
    if (state.mode === 'server') {
      return '<div class="adm-callout is-ok">' + ico('check', 16) +
        '<div><b>Server lokal terdeteksi.</b> Tombol <b>Simpan ke Server</b> menulis langsung ke <code>js/data.js</code> dan meng-upload gambar ke <code>assets/img/</code> di komputer ini. Untuk live, jalankan <code>git add -A</code>, <code>git commit</code>, <code>git push</code> — atau hubungkan GitHub di kartu sebelah.</div></div>';
    }
    return '<div class="adm-callout is-warn">' + ico('alert', 16) +
      '<div><b>Mode browser lokal.</b> Perubahan hanya tersimpan di localStorage browser ini dan belum dilihat pengunjung. Agar tersimpan ke situs: jalankan <code>node server.js</code> lalu buka <code>http://localhost:8080/admin.html</code>, atau hubungkan GitHub di kartu sebelah.</div></div>';
  }
  function ghStatusHTML() {
    var st = state.ghStatus;
    if (!st) return '';
    return '<div class="adm-callout ' + (st.ok ? 'is-ok' : 'is-danger') + '" style="margin-bottom:14px">' +
      ico(st.ok ? 'check' : 'alert', 16) + '<div>' + esc(st.text) + '</div></div>';
  }
  VIEW_RENDER.pengaturan = function () {
    var c = state.data.config;
    var savedGh = state.gh;
    var gh = state.ghForm || savedGh;
    var ghEditing = !!state.ghForm;
    var tokenSaved = !!savedGh.token;
    var hasOverride = !!readOverride();

    var infoCard =
      '<section class="adm-card"><div class="adm-card-head"><div><h2>Info Toko &amp; WhatsApp</h2><p>Nama brand, nomor WA, dan pengaturan halaman</p></div></div>' +
      '<div class="adm-card-body">' +
        '<div class="adm-form-grid">' +
          '<label class="adm-field"><span>Nama brand</span><input type="text" data-cfg="brandName" value="' + esc(c.brandName) + '"></label>' +
          '<label class="adm-field"><span>Domain (ticker)</span><input type="text" data-cfg="domain" value="' + esc(c.domain) + '"></label>' +
          '<label class="adm-field"><span>Nomor WhatsApp utama</span><input type="text" data-cfg="waNumber" inputmode="numeric" value="' + esc(c.waNumber) + '" placeholder="628xxxxxxxxxx"><small>Untuk tombol Pesan, Tawar, footer. Format 62xxx tanpa + / spasi.</small></label>' +
          '<label class="adm-field"><span>Nomor WhatsApp Japost</span><input type="text" data-cfg="japostWaNumber" inputmode="numeric" value="' + esc(c.japostWaNumber) + '" placeholder="628xxxxxxxxxx"><small>Untuk tombol "Posting akun lewat Japost".</small></label>' +
          '<label class="adm-field"><span>Nomor WhatsApp Customer Service</span><input type="text" data-cfg="csNumber" inputmode="numeric" value="' + esc(c.csNumber) + '" placeholder="628xxxxxxxxxx"><small>Untuk tombol Chat CS &amp; asisten AI.</small></label>' +
          '<label class="adm-field"><span>Produk per halaman (stock)</span><input type="number" data-cfg="perPage" min="1" max="100" value="' + esc(c.perPage) + '"></label>' +
          '<label class="adm-field"><span>Hasil per halaman (pencarian)</span><input type="number" data-cfg="searchPerPage" min="1" max="60" value="' + esc(c.searchPerPage) + '"></label>' +
          '<label class="adm-field"><span>Jumlah produk di beranda</span><input type="number" data-cfg="homeStockCount" min="1" max="100" value="' + esc(c.homeStockCount) + '"></label>' +
          '<label class="adm-field span-2"><span>Judul panel grup di beranda</span><input type="text" data-cfg="groupTitle" value="' + esc(c.groupTitle) + '"></label>' +
          '<label class="adm-field span-2"><span>Deskripsi panel grup di beranda</span><textarea data-cfg="groupDesc" rows="2">' + esc(c.groupDesc) + '</textarea></label>' +
        '</div>' +
        '<div class="adm-divider"></div>' +
        '<div class="adm-btn-row" style="align-items:center">' +
          '<button type="button" class="adm-btn adm-btn--primary" data-act="apply-settings">' + ico('save', 16) + ' Simpan Pengaturan</button>' +
          '<span class="adm-help">Pengaturan langsung disimpan memakai mode aktif (' + esc(saveButtonText()) + ').</span>' +
        '</div>' +
      '</div></section>';

    var modeCard =
      '<section class="adm-card"><div class="adm-card-head"><div><h2>Mode Penyimpanan</h2><p>Ke mana tombol ' + esc(saveButtonText()) + ' menulis data</p></div>' + modePillHTML() + '</div>' +
      '<div class="adm-card-body">' + modeExplanationHTML() +
        '<dl class="adm-kv" style="margin-top:14px">' +
          '<dt>Server lokal</dt><dd>' + (state.serverAvailable ? 'Terdeteksi (node server.js)' : 'Tidak terdeteksi') + '</dd>' +
          '<dt>GitHub</dt><dd>' + (tokenSaved ? 'Terhubung — ' + esc(savedGh.owner + '/' + savedGh.repo + '@' + savedGh.branch) : 'Belum terhubung') + '</dd>' +
          '<dt>Salinan browser</dt><dd>' + (hasOverride ? 'Ada (localStorage aktif)' : 'Tidak ada') + '</dd>' +
        '</dl>' +
      '</div></section>';

    var dataCard =
      '<section class="adm-card"><div class="adm-card-head"><div><h2>Data &amp; Backup</h2><p>Export, import, dan reset data</p></div></div>' +
      '<div class="adm-card-body">' +
        '<div class="adm-btn-row">' +
          '<button type="button" class="adm-btn" data-act="export-js">' + ico('download', 16) + ' Export data.js</button>' +
          '<button type="button" class="adm-btn" data-act="export-json">' + ico('download', 16) + ' Export JSON</button>' +
          '<button type="button" class="adm-btn" data-act="import-file">' + ico('upload', 16) + ' Import File</button>' +
          '<button type="button" class="adm-btn" data-act="reload-file">' + ico('refresh', 16) + ' Muat Ulang dari js/data.js</button>' +
          (hasOverride ? '<button type="button" class="adm-btn adm-btn--danger" data-act="clear-override">' + ico('trash', 16) + ' Hapus Salinan Browser</button>' : '') +
        '</div>' +
        '<p class="adm-help" style="margin:12px 0 0">Import menerima file <code>data.js</code> hasil Export atau file <code>.json</code> dengan struktur yang sama (config, products, categories, banners, groups, rentals, japosts). Setelah import, klik <b>' + esc(saveButtonText()) + '</b> untuk menerapkan.</p>' +
      '</div></section>';

    var ghCard =
      '<section class="adm-card"><div class="adm-card-head"><div><h2>GitHub — Publish Langsung</h2><p>Simpan perubahan ke repo &amp; situs live (GitHub Pages)</p></div>' +
        '<span class="adm-pill ' + (tokenSaved ? 'adm-pill--ready' : 'adm-pill--muted') + '">' + (tokenSaved ? 'Terhubung' : 'Belum terhubung') + '</span></div>' +
      '<div class="adm-card-body">' + ghStatusHTML() +
        '<div class="adm-form-grid">' +
          '<label class="adm-field"><span>Pemilik repo (owner)</span><input type="text" id="ghOwner" value="' + esc(gh.owner) + '" autocomplete="off" spellcheck="false"></label>' +
          '<label class="adm-field"><span>Nama repo</span><input type="text" id="ghRepo" value="' + esc(gh.repo) + '" autocomplete="off" spellcheck="false"></label>' +
          '<label class="adm-field"><span>Branch</span><input type="text" id="ghBranch" value="' + esc(gh.branch) + '" autocomplete="off" spellcheck="false"></label>' +
          '<label class="adm-field"><span>File data</span><input type="text" value="js/data.js" disabled></label>' +
          '<label class="adm-field span-2"><span>Personal Access Token (fine-grained)</span>' +
            '<input type="password" id="ghToken" autocomplete="off" spellcheck="false" value="' + esc(ghEditing ? gh.token : '') + '" placeholder="' + (tokenSaved ? '•••••••••••• (token tersimpan — isi hanya jika ingin mengganti)' : 'github_pat_… atau ghp_…') + '">' +
            '<small>Token disimpan hanya di localStorage browser ini dan dikirim langsung ke <code>api.github.com</code>.</small></label>' +
        '</div>' +
        '<div class="adm-divider"></div>' +
        '<div class="adm-btn-row">' +
          '<button type="button" class="adm-btn adm-btn--primary' + (state.ghBusy ? ' is-busy' : '') + '" data-act="gh-save"' + (state.ghBusy ? ' disabled' : '') + '>' + ico('cloud', 16) + ' ' + (state.ghBusy ? 'Menguji koneksi…' : (tokenSaved ? 'Tes & Perbarui Koneksi' : 'Tes & Simpan Koneksi')) + '</button>' +
          (tokenSaved ? '<button type="button" class="adm-btn adm-btn--danger" data-act="gh-disconnect"' + (state.ghBusy ? ' disabled' : '') + '>Putuskan GitHub</button>' : '') +
        '</div>' +
        '<div class="adm-divider"></div>' +
        '<p class="adm-step"><b>1</b><span>Buka <a href="https://github.com/settings/personal-access-tokens/new" target="_blank" rel="noopener">github.com/settings/personal-access-tokens/new</a> → buat <b>Fine-grained token</b>.</span></p>' +
        '<p class="adm-step"><b>2</b><span><b>Repository access</b> → Only select repositories → pilih <code>' + esc(gh.owner + '/' + gh.repo) + '</code>.</span></p>' +
        '<p class="adm-step"><b>3</b><span><b>Permissions → Repository permissions → Contents: Read and write</b> (Metadata otomatis Read).</span></p>' +
        '<p class="adm-step"><b>4</b><span>Generate token → copy → tempel di kolom Token → klik <b>Tes &amp; Simpan Koneksi</b>.</span></p>' +
        '<p class="adm-step"><b>5</b><span>Setiap selesai edit, klik <b>Publish ke GitHub</b>. Data + gambar baru di-commit sekaligus; tunggu ±1 menit lalu refresh situs (Ctrl+F5).</span></p>' +
      '</div></section>';

    var previewCard =
      '<section class="adm-card"><div class="adm-card-head"><div><h2>Pratinjau Situs</h2><p>Memuat index.html di dalam panel ini</p></div>' +
        '<span><button type="button" class="adm-btn adm-btn--sm" data-act="refresh-preview">' + ico('refresh', 14) + ' Refresh</button> ' +
        '<a class="adm-btn adm-btn--sm" href="../index.html" target="_blank" rel="noopener">' + ico('external', 14) + ' Tab Baru</a></span></div>' +
      '<div class="adm-card-body">' +
        '<iframe class="adm-preview-frame" id="previewFrame" src="../index.html" title="Pratinjau situs Sjim" loading="lazy"></iframe>' +
        '<p class="adm-help" style="margin:10px 0 0">Pratinjau memuat <code>index.html</code> dari folder situs ini (klik <b>Refresh</b> setelah menyimpan). Di mode browser lokal, pratinjau langsung memakai data localStorage browser ini. Setelah <b>Publish ke GitHub</b>, situs live ikut ter-update dalam ±1 menit.</p>' +
      '</div></section>';

    return overrideNoticeHTML() +
      '<div class="adm-settings">' +
        '<div class="adm-stack">' + infoCard + modeCard + dataCard + '</div>' +
        '<div class="adm-stack">' + ghCard + previewCard + '</div>' +
      '</div>';
  };

  // ======================================================================
  //  DRAWER: FORM TAMBAH / EDIT
  // ======================================================================
  function showFormError(root, msg) {
    var e = root.querySelector('#formErr') || root.querySelector('#prodErr');
    if (e) { e.textContent = msg; e.hidden = false; }
    el.drawerBody.scrollTop = 0;
  }
  function bindDrawerActions(root, onSave) {
    var cancel = el.drawerFoot.querySelector('[data-drawer="cancel"]');
    var save = el.drawerFoot.querySelector('[data-drawer="save"]');
    if (cancel) cancel.addEventListener('click', closeDrawer);
    if (save) save.addEventListener('click', onSave);
  }
  function formatMoneyInput(input) {
    var digits = String(input.value || '').replace(/\D/g, '').replace(/^0+(?=\d)/, '');
    var out = digits ? fmtNum(parseInt(digits, 10)) : '';
    if (input.value !== out) input.value = out;
  }
  function drawerFootHTML(saveLabel) {
    return '<button type="button" class="adm-btn" data-drawer="cancel">Batal</button>' +
      '<button type="button" class="adm-btn adm-btn--primary" data-drawer="save">' + ico('save', 16) + ' ' + esc(saveLabel) + '</button>';
  }

  // ---------- Produk ----------
  function openProductDrawer(id) {
    var existing = id ? findProduct(id) : null;
    var isNew = !existing;
    var draft = existing ? clone(existing) : {
      id: 'produk-' + uuid(), name: '', game: (state.data.categories[0] && state.data.categories[0].label) || 'Mobile Legends',
      price: 0, discountPrice: 0, rating: 5, badge: '', specs: [], sold: false, image: '', images: []
    };
    var gallery = (Array.isArray(draft.images) ? draft.images : []).filter(function (x) { return x && x !== draft.image; });
    var game = draft.game || '';
    var games = gameLabels();
    if (game && games.indexOf(game) === -1) games.push(game);
    var badgeList = '<datalist id="badgeList">' + BADGE_OPTIONS.map(function (b) { return '<option value="' + esc(b) + '">'; }).join('') + '</datalist>';

    var body =
      '<p class="adm-form-err" id="prodErr" hidden></p>' +
      '<div class="adm-section-title">Informasi Produk</div>' +
      '<div class="adm-form-grid">' +
        '<label class="adm-field span-2"><span>Nama produk / akun *</span>' +
          '<input type="text" data-f="name" value="' + esc(draft.name) + '" placeholder="Contoh: MLBB PELAJAR" maxlength="120" autocomplete="off"></label>' +
        '<label class="adm-field"><span>Game (kategori) *</span><select data-f="game">' +
          games.map(function (g) { return '<option value="' + esc(g) + '"' + (g === game ? ' selected' : '') + '>' + esc(g) + '</option>'; }).join('') +
        '</select></label>' +
        '<label class="adm-field"><span>Badge</span>' +
          '<input type="text" data-f="badge" list="badgeList" value="' + esc(draft.badge || '') + '" placeholder="PELAJAR / BEST SELLER / LIMITED" autocomplete="off">' + badgeList +
          '<small>Opsional. Kosongkan jika tanpa badge.</small></label>' +
        '<div class="span-2"><label class="adm-toggle"><input type="checkbox" data-f="sold"' + (draft.sold ? ' checked' : '') + '>' +
          '<span class="track"></span><span><b>Tandai terjual (SOLD)</b>' +
          '<small>Produk tampil dengan stempel SOLD di situs dan tombol Pesan/Tawar dikunci.</small></span></label></div>' +
      '</div>' +
      '<div class="adm-section-title">Harga</div>' +
      '<div class="adm-form-grid">' +
        '<label class="adm-field"><span>Harga asli *</span>' +
          '<span class="adm-money"><span>Rp</span><input type="text" inputmode="numeric" data-f="price" value="' + esc(draft.price ? fmtNum(draft.price) : '') + '" placeholder="500.000" autocomplete="off"></span></label>' +
        '<label class="adm-field"><span>Harga diskon (opsional)</span>' +
          '<span class="adm-money"><span>Rp</span><input type="text" inputmode="numeric" data-f="discountPrice" value="' + esc(draft.discountPrice && draft.discountPrice < draft.price ? fmtNum(draft.discountPrice) : '') + '" placeholder="Kosongkan jika tanpa diskon" autocomplete="off"></span>' +
          '<small id="prodPriceHint"></small></label>' +
      '</div>' +
      '<div class="adm-section-title">Detail Akun (Spesifikasi)</div>' +
      '<label class="adm-field"><span>Spesifikasi / deskripsi</span>' +
        '<textarea data-f="specs" rows="4" placeholder="Satu poin per baris, contoh:&#10;ALL STOK NO GARANSI&#10;TAPI SUDAH DIAMANKAN ADMIN">' +
        esc((draft.specs || []).join('\n')) + '</textarea>' +
        '<small>Tiap baris tampil sebagai poin spesifikasi di kartu produk &amp; halaman detail.</small></label>' +
      '<div class="adm-section-title">Gambar</div>' +
      '<div class="adm-form-grid">' +
        '<div class="adm-field"><span class="adm-label">Gambar utama (cover) *</span>' + pickerHTML('image', draft.image, 'product') + '</div>' +
        '<div class="adm-field"><span class="adm-label">Galeri foto tambahan</span>' +
          '<div class="adm-gallery" id="prodGallery"></div>' +
          '<small style="margin-top:6px">Tampil sebagai thumbnail di halaman detail (maks 8 foto).</small></div>' +
      '</div>' +
      '<div class="adm-section-title">Info</div>' +
      '<p class="adm-help">ID: <code>' + esc(draft.id) + '</code><br>Link detail mengikuti nama produk: <code>#/stock-akun/' + esc(slugify(draft.name || 'akun') + '--' + draft.id) + '</code></p>';

    openDrawer({
      eyebrow: isNew ? 'Produk baru' : 'Edit produk',
      title: isNew ? 'Tambah Produk' : draft.name,
      body: body,
      foot: drawerFootHTML(isNew ? 'Tambah Produk' : 'Simpan Perubahan'),
      onMount: function (root) {
        function readF(name) { return readField(root, name); }
        function syncPriceHint() {
          var hint = root.querySelector('#prodPriceHint');
          if (!hint) return;
          var pr = num(readF('price'));
          var dp = num(readF('discountPrice'));
          if (pr > 0 && dp > 0 && dp < pr) hint.textContent = 'Harga final: ' + fmt(dp) + ' · diskon ' + Math.round((1 - dp / pr) * 100) + '%.';
          else if (pr > 0 && dp > 0 && dp >= pr) hint.textContent = 'Harga diskon harus lebih kecil dari harga asli.';
          else hint.textContent = 'Tanpa diskon — harga final sama dengan harga asli.';
        }
        function renderGallery() {
          var wrap = root.querySelector('#prodGallery');
          if (!wrap) return;
          wrap.innerHTML = gallery.map(function (src, i) {
            return '<div class="adm-gallery-item"><img src="' + esc(imageSrc(src)) + '" alt="">' +
              '<button type="button" data-g="' + i + '" title="Hapus foto" aria-label="Hapus foto">' + ico('x', 12) + '</button></div>';
          }).join('') + (gallery.length < 8
            ? '<button type="button" class="adm-gallery-add" id="prodGalleryAdd">' + ico('plus', 18) + '<span>Tambah foto</span></button>'
            : '');
        }
        function submitProduct() {
          var name = trim(readF('name'));
          if (!name) return showFormError(root, 'Nama produk wajib diisi.');
          var price = Math.round(num(readF('price')));
          if (!(price > 0)) return showFormError(root, 'Harga asli wajib diisi dan harus lebih dari 0.');
          var dp = Math.round(num(readF('discountPrice')));
          if (dp > 0 && dp >= price) return showFormError(root, 'Harga diskon harus lebih kecil dari harga asli (atau kosongkan jika tanpa diskon).');
          var cover = readF('image');
          if (!cover) return showFormError(root, 'Gambar utama (cover) wajib dipilih.');
          var item = clone(draft);
          item.name = name;
          item.game = trim(readF('game')) || (state.data.categories[0] && state.data.categories[0].label) || 'Mobile Legends';
          item.badge = trim(readF('badge'));
          item.sold = !!readF('sold');
          item.price = price;
          item.discountPrice = (dp > 0 && dp < price) ? dp : price;
          item.rating = num(item.rating) || 5;
          item.specs = String(readF('specs') || '').split('\n').map(trim).filter(Boolean);
          item.image = cover;
          var merged = [cover].concat(gallery.filter(function (x) { return x && x !== cover; }));
          item.images = merged.filter(function (x, i, a) { return a.indexOf(x) === i; });
          if (isNew) {
            state.data.products.unshift(item);
            state.filters.produkPage = 1;
          } else {
            var at = -1;
            for (var i = 0; i < state.data.products.length; i++) if (state.data.products[i].id === id) { at = i; break; }
            if (at === -1) return showFormError(root, 'Produk sudah tidak ada. Tutup lalu muat ulang halaman.');
            state.data.products[at] = item;
          }
          closeDrawer();
          refresh();
          toast((isNew ? 'Produk ditambahkan di urutan paling atas.' : 'Perubahan produk diterapkan.') + ' Klik ' + saveButtonText() + ' untuk menyimpan.', 'ok');
        }

        bindPicker(root, 'image', 'product');
        renderGallery();
        syncPriceHint();

        root.querySelector('#prodGallery').addEventListener('click', function (e) {
          var t = e.target;
          var rm = t.closest ? t.closest('[data-g]') : null;
          if (rm) {
            gallery.splice(parseInt(rm.getAttribute('data-g'), 10), 1);
            renderGallery();
            return;
          }
          if (t.closest && t.closest('#prodGalleryAdd')) {
            pickFile(true, async function (files) {
              var list = Array.prototype.slice.call(files || []);
              if (!list.length) return;
              for (var i = 0; i < list.length && gallery.length < 8; i++) {
                try {
                  toast('Memproses gambar…');
                  var res = await processImage(list[i], IMG_RULES.product);
                  gallery.push(makeImageValue(res, IMG_RULES.product));
                } catch (err) { toast(err.message || 'Gagal memproses gambar.', 'err'); }
              }
              renderGallery();
              toast('Galeri diperbarui (' + gallery.length + ' foto).', 'ok');
            });
          }
        });
        root.addEventListener('input', function (e) {
          var f = e.target && e.target.getAttribute ? e.target.getAttribute('data-f') : null;
          if (f === 'price' || f === 'discountPrice') { formatMoneyInput(e.target); syncPriceHint(); }
        });
        bindDrawerActions(root, submitProduct);
      }
    });
  }

  // ---------- Banner ----------
  function openBannerDrawer(id) {
    var idx = -1;
    if (id) for (var i = 0; i < state.data.banners.length; i++) if (state.data.banners[i].id === id) { idx = i; break; }
    var isNew = idx === -1;
    var draft = isNew ? { id: '', image: '', alt: '' } : clone(state.data.banners[idx]);
    if (isNew) {
      var n = state.data.banners.length + 1;
      draft.id = 'banner-' + n;
      while (state.data.banners.some(function (b) { return b.id === draft.id; })) { n++; draft.id = 'banner-' + n; }
    }
    function usedIds() { return state.data.banners.map(function (b) { return b.id; }); }

    var body =
      '<p class="adm-form-err" id="formErr" hidden></p>' +
      '<div class="adm-form-grid">' +
        '<label class="adm-field span-2"><span>Teks alternatif (alt)</span>' +
          '<input type="text" data-f="alt" value="' + esc(draft.alt || '') + '" placeholder="Contoh: Promo top up game di Sjim" maxlength="120" autocomplete="off">' +
          '<small>Dipakai untuk aksesibilitas &amp; SEO gambar banner.</small></label>' +
        '<div class="adm-field span-2"><span class="adm-label">Gambar banner (1200×400) *</span>' + pickerHTML('image', draft.image, 'banner') + '</div>' +
      '</div>' +
      '<p class="adm-help" style="margin-top:14px">ID banner: <code>' + esc(draft.id) + '</code>' + (isNew ? ' · Banner baru ditambahkan di urutan terakhir slider.' : '') + '</p>';

    openDrawer({
      eyebrow: isNew ? 'Banner baru' : 'Edit banner',
      title: isNew ? 'Tambah Banner' : (draft.alt || 'Edit Banner'),
      body: body,
      foot: drawerFootHTML(isNew ? 'Tambah Banner' : 'Simpan Perubahan'),
      onMount: function (root) {
        bindPicker(root, 'image', 'banner');
        bindDrawerActions(root, function () {
          var img = readField(root, 'image');
          if (!img) return showFormError(root, 'Gambar banner wajib dipilih.');
          var item = clone(draft);
          item.image = img;
          item.alt = trim(readField(root, 'alt')) || ('Banner ' + (isNew ? state.data.banners.length + 1 : idx + 1));
          if (isNew) state.data.banners.push(item); else state.data.banners[idx] = item;
          closeDrawer();
          refresh();
          toast((isNew ? 'Banner ditambahkan.' : 'Banner diperbarui.') + ' Klik ' + saveButtonText() + ' untuk menyimpan.', 'ok');
        });
      }
    });
  }

  // ---------- Kategori ----------
  function openKategoriDrawer(id) {
    var idx = -1;
    if (id) for (var i = 0; i < state.data.categories.length; i++) if (state.data.categories[i].id === id) { idx = i; break; }
    var isNew = idx === -1;
    var draft = isNew ? { id: '', label: '', image: '', slug: '' } : clone(state.data.categories[idx]);

    var body =
      '<p class="adm-form-err" id="formErr" hidden></p>' +
      '<div class="adm-form-grid">' +
        '<label class="adm-field span-2"><span>Label game *</span>' +
          '<input type="text" data-f="label" value="' + esc(draft.label || '') + '" placeholder="Contoh: Free Fire" maxlength="40" autocomplete="off">' +
          '<small>Harus sama persis dengan field <b>Game</b> di produk agar produk muncul di kategori ini.</small></label>' +
        '<label class="adm-field"><span>ID kategori</span>' +
          '<input type="text" data-f="id" value="' + esc(draft.id || '') + '" placeholder="category-nama-game" autocomplete="off" spellcheck="false">' +
          '<small>Dipakai di URL <code>#/kategori/&lt;id&gt;</code>. Huruf kecil, angka, strip. Kosongkan saat menambah untuk otomatis.</small></label>' +
        '<label class="adm-field"><span>Slug</span>' +
          '<input type="text" data-f="slug" value="' + esc(draft.slug || '') + '" placeholder="otomatis dari label" autocomplete="off" spellcheck="false">' +
          '<small>Opsional, dipakai sebagai alternatif URL.</small></label>' +
        '<div class="adm-field span-2"><span class="adm-label">Ikon / gambar kategori</span>' + pickerHTML('image', draft.image, 'category') + '</div>' +
      '</div>' +
      '<div class="adm-callout" style="margin-top:14px">' + ico('info', 16) +
        '<div>Mengubah label kategori tidak otomatis mengubah field Game di produk. Jika label diganti, sesuaikan produknya lewat menu Produk.</div></div>';

    openDrawer({
      eyebrow: isNew ? 'Kategori baru' : 'Edit kategori',
      title: isNew ? 'Tambah Kategori' : (draft.label || 'Edit Kategori'),
      body: body,
      foot: drawerFootHTML(isNew ? 'Tambah Kategori' : 'Simpan Perubahan'),
      onMount: function (root) {
        bindPicker(root, 'image', 'category');
        bindDrawerActions(root, function () {
          var label = trim(readField(root, 'label'));
          if (!label) return showFormError(root, 'Label game wajib diisi.');
          var cid = trim(readField(root, 'id')).toLowerCase();
          if (!cid) cid = 'category-' + slugify(label);
          if (!/^[a-z0-9][a-z0-9-]*$/.test(cid)) return showFormError(root, 'ID kategori hanya boleh huruf kecil, angka, dan strip (-).');
          var duplicate = state.data.categories.some(function (c, i) { return c.id === cid && i !== idx; });
          if (duplicate) return showFormError(root, 'ID kategori sudah dipakai. Gunakan ID lain.');
          var slug = trim(readField(root, 'slug')).toLowerCase() || slugify(label);
          var item = clone(draft);
          item.id = cid;
          item.label = label;
          item.slug = slug;
          item.image = readField(root, 'image') || '';
          if (isNew) state.data.categories.push(item); else state.data.categories[idx] = item;
          closeDrawer();
          refresh();
          toast((isNew ? 'Kategori ditambahkan.' : 'Kategori diperbarui.') + ' Klik ' + saveButtonText() + ' untuk menyimpan.', 'ok');
        });
      }
    });
  }

  // ---------- Grup ----------
  function openGrupDrawer(id) {
    var idx = -1;
    if (id) for (var i = 0; i < state.data.groups.length; i++) if (state.data.groups[i].id === id) { idx = i; break; }
    var isNew = idx === -1;
    var draft = isNew ? { id: '', name: '', url: '', internal: false, image: '' } : clone(state.data.groups[idx]);
    if (isNew) draft.id = 'grup-' + uuid().slice(0, 8);

    var body =
      '<p class="adm-form-err" id="formErr" hidden></p>' +
      '<div class="adm-form-grid">' +
        '<label class="adm-field span-2"><span>Nama grup / tombol *</span>' +
          '<input type="text" data-f="name" value="' + esc(draft.name || '') + '" placeholder="Contoh: GRUP TERBUKA 1-30" maxlength="80" autocomplete="off"></label>' +
        '<label class="adm-field span-2"><span>Link / tujuan *</span>' +
          '<input type="text" data-f="url" value="' + esc(draft.url || '') + '" placeholder="https://wa.me/628xxx atau #/stock-akun" autocomplete="off" spellcheck="false">' +
          '<small>Link luar diawali <code>https://</code> (dibuka tab baru). Link internal situs diawali <code>#/</code>, contoh <code>#/stock-akun</code>.</small></label>' +
        '<div class="span-2"><label class="adm-toggle"><input type="checkbox" data-f="internal"' + (draft.internal || isInternalUrl(draft.url) ? ' checked' : '') + '>' +
          '<span class="track"></span><span><b>Link internal situs</b><small>Jika aktif, link dibuka di tab yang sama. Jika nonaktif dan diawali https://, dibuka di tab baru.</small></span></label></div>' +
        '<div class="adm-field span-2"><span class="adm-label">Ikon grup (opsional)</span>' + pickerHTML('image', draft.image || '', 'group') + '</div>' +
      '</div>' +
      '<p class="adm-help" style="margin-top:14px">Kosongkan ikon untuk memakai ikon default <code>assets/img/group-icon.png</code>.</p>';

    openDrawer({
      eyebrow: isNew ? 'Grup baru' : 'Edit grup',
      title: isNew ? 'Tambah Grup' : (draft.name || 'Edit Grup'),
      body: body,
      foot: drawerFootHTML(isNew ? 'Tambah Grup' : 'Simpan Perubahan'),
      onMount: function (root) {
        var urlInput = root.querySelector('[data-f="url"]');
        var internalBox = root.querySelector('[data-f="internal"]');
        urlInput.addEventListener('input', function () {
          if (urlInput.value.charAt(0) === '#') internalBox.checked = true;
        });
        bindPicker(root, 'image', 'group');
        bindDrawerActions(root, function () {
          var name = trim(readField(root, 'name'));
          if (!name) return showFormError(root, 'Nama grup wajib diisi.');
          var url = trim(readField(root, 'url'));
          if (!url) return showFormError(root, 'Link / tujuan wajib diisi.');
          if (url.charAt(0) !== '#' && !/^https?:\/\//i.test(url)) {
            return showFormError(root, 'Link harus diawali https:// atau #/ (halaman internal situs).');
          }
          var item = clone(draft);
          item.name = name;
          item.url = url;
          item.internal = !!readField(root, 'internal') || isInternalUrl(url);
          item.image = readField(root, 'image') || '';
          if (isNew) state.data.groups.push(item); else state.data.groups[idx] = item;
          closeDrawer();
          refresh();
          toast((isNew ? 'Grup ditambahkan.' : 'Grup diperbarui.') + ' Klik ' + saveButtonText() + ' untuk menyimpan.', 'ok');
        });
      }
    });
  }

  // ---------- Rental ----------
  function openRentalDrawer(id) {
    var idx = -1;
    if (id) for (var i = 0; i < state.data.rentals.length; i++) if (state.data.rentals[i].id === id) { idx = i; break; }
    var isNew = idx === -1;
    var draft = isNew ? {
      id: 'rental-' + uuid().slice(0, 8), name: '', game: (state.data.categories[0] && state.data.categories[0].label) || 'Mobile Legends',
      price: 0, booking: false, image: ''
    } : clone(state.data.rentals[idx]);
    if (isNew && state.data.rentals.some(function (r) { return r.id === draft.id; })) draft.id = 'rental-' + uuid().slice(0, 8);
    var game = draft.game || '';
    var games = gameLabels();
    if (game && games.indexOf(game) === -1) games.push(game);

    var body =
      '<p class="adm-form-err" id="formErr" hidden></p>' +
      '<div class="adm-section-title">Informasi Rental</div>' +
      '<div class="adm-form-grid">' +
        '<label class="adm-field span-2"><span>Nama akun rental *</span>' +
          '<input type="text" data-f="name" value="' + esc(draft.name || '') + '" placeholder="Contoh: Rental MLBB Sultan" maxlength="120" autocomplete="off"></label>' +
        '<label class="adm-field"><span>Game (kategori) *</span><select data-f="game">' +
          games.map(function (g) { return '<option value="' + esc(g) + '"' + (g === game ? ' selected' : '') + '>' + esc(g) + '</option>'; }).join('') +
        '</select></label>' +
        '<label class="adm-field"><span>Harga sewa / hari *</span>' +
          '<span class="adm-money"><span>Rp</span><input type="text" inputmode="numeric" data-f="price" value="' + esc(draft.price ? fmtNum(draft.price) : '') + '" placeholder="50.000" autocomplete="off"></span></label>' +
        '<div class="span-2"><label class="adm-toggle"><input type="checkbox" data-f="booking"' + (draft.booking || draft.status === 'booking' ? ' checked' : '') + '>' +
          '<span class="track"></span><span><b>Sedang booking</b><small>Jika aktif, akun tampil dengan label Booking &amp; masuk filter Booking di halaman Rental.</small></span></label></div>' +
        '<div class="adm-field span-2"><span class="adm-label">Gambar akun *</span>' + pickerHTML('image', draft.image || '', 'rental') + '</div>' +
      '</div>' +
      '<p class="adm-help" style="margin-top:14px">ID: <code>' + esc(draft.id) + '</code> · Item rental juga tampil di tab <b>Rental</b> halaman kategori sesuai Game.</p>';

    openDrawer({
      eyebrow: isNew ? 'Rental baru' : 'Edit rental',
      title: isNew ? 'Tambah Rental' : (draft.name || 'Edit Rental'),
      body: body,
      foot: drawerFootHTML(isNew ? 'Tambah Rental' : 'Simpan Perubahan'),
      onMount: function (root) {
        bindPicker(root, 'image', 'rental');
        var priceInput = root.querySelector('[data-f="price"]');
        priceInput.addEventListener('input', function () { formatMoneyInput(priceInput); });
        bindDrawerActions(root, function () {
          var name = trim(readField(root, 'name'));
          if (!name) return showFormError(root, 'Nama akun rental wajib diisi.');
          var price = Math.round(num(readField(root, 'price')));
          if (!(price > 0)) return showFormError(root, 'Harga sewa wajib diisi dan harus lebih dari 0.');
          var img = readField(root, 'image');
          if (!img) return showFormError(root, 'Gambar akun rental wajib dipilih.');
          var item = clone(draft);
          item.name = name;
          item.game = trim(readField(root, 'game')) || (state.data.categories[0] && state.data.categories[0].label) || 'Mobile Legends';
          item.price = price;
          item.image = img;
          item.booking = !!readField(root, 'booking');
          if (item.booking) item.status = 'booking'; else delete item.status;
          if (isNew) state.data.rentals.push(item); else state.data.rentals[idx] = item;
          closeDrawer();
          refresh();
          toast((isNew ? 'Rental ditambahkan.' : 'Rental diperbarui.') + ' Klik ' + saveButtonText() + ' untuk menyimpan.', 'ok');
        });
      }
    });
  }

  // ---------- Japost ----------
  function openJapostDrawer(id) {
    var idx = -1;
    if (id) for (var i = 0; i < state.data.japosts.length; i++) if (state.data.japosts[i].id === id) { idx = i; break; }
    var isNew = idx === -1;
    var draft = isNew ? {
      id: 'japost-' + uuid().slice(0, 8), name: '', game: (state.data.categories[0] && state.data.categories[0].label) || 'Mobile Legends',
      price: 0, image: ''
    } : clone(state.data.japosts[idx]);
    if (isNew && state.data.japosts.some(function (j) { return j.id === draft.id; })) draft.id = 'japost-' + uuid().slice(0, 8);
    var game = draft.game || '';
    var games = gameLabels();
    if (game && games.indexOf(game) === -1) games.push(game);

    var body =
      '<p class="adm-form-err" id="formErr" hidden></p>' +
      '<div class="adm-section-title">Informasi Japost</div>' +
      '<div class="adm-form-grid">' +
        '<label class="adm-field span-2"><span>Nama akun japost *</span>' +
          '<input type="text" data-f="name" value="' + esc(draft.name || '') + '" placeholder="Contoh: Akun MLBB Collector" maxlength="120" autocomplete="off"></label>' +
        '<label class="adm-field"><span>Game (kategori) *</span><select data-f="game">' +
          games.map(function (g) { return '<option value="' + esc(g) + '"' + (g === game ? ' selected' : '') + '>' + esc(g) + '</option>'; }).join('') +
        '</select></label>' +
        '<label class="adm-field"><span>Harga (opsional)</span>' +
          '<span class="adm-money"><span>Rp</span><input type="text" inputmode="numeric" data-f="price" value="' + esc(draft.price ? fmtNum(draft.price) : '') + '" placeholder="Kosongkan = Hubungi admin" autocomplete="off"></span>' +
          '<small>Jika dikosongkan / 0, kartu menampilkan "Hubungi admin".</small></label>' +
        '<div class="adm-field span-2"><span class="adm-label">Gambar akun *</span>' + pickerHTML('image', draft.image || '', 'japost') + '</div>' +
      '</div>' +
      '<p class="adm-help" style="margin-top:14px">ID: <code>' + esc(draft.id) + '</code> · Item japost juga tampil di tab <b>Japost</b> halaman kategori sesuai Game.</p>';

    openDrawer({
      eyebrow: isNew ? 'Japost baru' : 'Edit japost',
      title: isNew ? 'Tambah Japost' : (draft.name || 'Edit Japost'),
      body: body,
      foot: drawerFootHTML(isNew ? 'Tambah Japost' : 'Simpan Perubahan'),
      onMount: function (root) {
        bindPicker(root, 'image', 'japost');
        var priceInput = root.querySelector('[data-f="price"]');
        priceInput.addEventListener('input', function () { formatMoneyInput(priceInput); });
        bindDrawerActions(root, function () {
          var name = trim(readField(root, 'name'));
          if (!name) return showFormError(root, 'Nama akun japost wajib diisi.');
          var img = readField(root, 'image');
          if (!img) return showFormError(root, 'Gambar akun japost wajib dipilih.');
          var item = clone(draft);
          item.name = name;
          item.game = trim(readField(root, 'game')) || (state.data.categories[0] && state.data.categories[0].label) || 'Mobile Legends';
          var pNum = Math.round(num(readField(root, 'price')));
          if (pNum > 0) {
            item.price = pNum;
            delete item.priceLabel;
          } else {
            delete item.price;
            item.priceLabel = 'Hubungi admin';
          }
          item.image = img;
          if (isNew) state.data.japosts.push(item); else state.data.japosts[idx] = item;
          closeDrawer();
          refresh();
          toast((isNew ? 'Japost ditambahkan.' : 'Japost diperbarui.') + ' Klik ' + saveButtonText() + ' untuk menyimpan.', 'ok');
        });
      }
    });
  }

  // ======================================================================
  //  PENGATURAN, SIMPAN, PUBLISH
  // ======================================================================
  function normPhone(raw) {
    var digits = String(raw == null ? '' : raw).replace(/\D/g, '');
    if (digits.charAt(0) === '0') digits = '62' + digits.slice(1);
    else if (digits.charAt(0) === '8') digits = '62' + digits;
    return digits;
  }
  function validateConfig(cfg) {
    cfg = cfg || {};
    var brandName = trim(cfg.brandName);
    if (!brandName) return { ok: false, error: 'Nama brand wajib diisi (menu Pengaturan).' };
    var domain = trim(cfg.domain);
    if (!domain) return { ok: false, error: 'Domain (ticker) wajib diisi (menu Pengaturan).' };
    var wa = normPhone(cfg.waNumber);
    if (!/^62\d{8,13}$/.test(wa)) return { ok: false, error: 'Nomor WhatsApp utama tidak valid. Gunakan format 62xxx, contoh 6281234567890.' };
    var jw = trim(cfg.japostWaNumber) === '' ? wa : normPhone(cfg.japostWaNumber);
    if (!/^62\d{8,13}$/.test(jw)) return { ok: false, error: 'Nomor WhatsApp Japost tidak valid. Gunakan format 62xxx atau kosongkan.' };
    var cs = trim(cfg.csNumber) === '' ? wa : normPhone(cfg.csNumber);
    if (!/^62\d{8,13}$/.test(cs)) return { ok: false, error: 'Nomor WhatsApp CS tidak valid. Gunakan format 62xxx atau kosongkan.' };
    var perPage = Math.round(num(cfg.perPage));
    if (!(perPage >= 1 && perPage <= 100)) return { ok: false, error: 'Produk per halaman (stock) harus 1–100.' };
    var searchPerPage = Math.round(num(cfg.searchPerPage));
    if (!(searchPerPage >= 1 && searchPerPage <= 60)) return { ok: false, error: 'Hasil per halaman (pencarian) harus 1–60.' };
    var homeStockCount = Math.round(num(cfg.homeStockCount));
    if (!(homeStockCount >= 1 && homeStockCount <= 100)) return { ok: false, error: 'Jumlah produk di beranda harus 1–100.' };
    var out = Object.assign({}, cfg, {
      brandName: brandName,
      domain: domain,
      waNumber: wa,
      japostWaNumber: jw,
      csNumber: cs,
      perPage: perPage,
      searchPerPage: searchPerPage,
      homeStockCount: homeStockCount,
      groupTitle: trim(cfg.groupTitle) || ('Gabung Grup ' + brandName),
      groupDesc: trim(cfg.groupDesc)
    });
    return { ok: true, cfg: out };
  }
  function syncConfigInput(input) {
    if (!state.data || !input) return;
    var key = input.getAttribute('data-cfg');
    if (!key) return;
    if (input.type === 'number') state.data.config[key] = input.value === '' ? 0 : Math.round(Number(input.value));
    else state.data.config[key] = input.value;
    updateChrome();
  }
  function applySettings() {
    var cfg = Object.assign({}, state.data.config);
    Array.prototype.forEach.call(el.content.querySelectorAll('[data-cfg]'), function (input) {
      var key = input.getAttribute('data-cfg');
      cfg[key] = input.type === 'number' ? (input.value === '' ? 0 : Math.round(Number(input.value))) : input.value;
    });
    state.data.config = cfg;
    updateChrome();
    save();
  }

  function resetPendingAfterSave(keepPreviews) {
    var urls = state.pendingUrls || {};
    Object.keys(urls).forEach(function (path) {
      if (keepPreviews) {
        state.localPreviews[path] = urls[path];
      } else {
        try { URL.revokeObjectURL(urls[path]); } catch (e) {}
      }
    });
    if (!keepPreviews) {
      var old = state.localPreviews || {};
      Object.keys(old).forEach(function (p) { try { URL.revokeObjectURL(old[p]); } catch (e) {} });
      state.localPreviews = {};
    }
    state.pending = {};
    state.pendingUrls = {};
  }

  async function saveServer(data) {
    var packed = await collectUploads(clone(data));
    var out = packed.data;
    var files = packed.files;
    var uploaded = 0;
    if (files.length) {
      var payload = [];
      for (var i = 0; i < files.length; i++) {
        payload.push({ path: files[i].path, base64: await blobToBase64(files[i].blob) });
      }
      var res = await apiUpload(payload);
      uploaded = (res && Array.isArray(res.written) && res.written.length) || payload.length;
    }
    await apiSaveData(out);
    state.data = out;
    state.base = JSON.stringify(out);
    resetPendingAfterSave(false);
    try { localStorage.removeItem(LS_OVERRIDE); } catch (e) {}
    state.overrideActive = false;
    state.dataSource = 'server';
    refresh();
    toast('Tersimpan ke js/data.js' + (uploaded ? ' + ' + uploaded + ' gambar ke assets/img/' : '') + '. Buka situs lalu Ctrl+F5 untuk melihat hasilnya.', 'ok');
  }

  async function saveLocal(data) {
    var out = await swapPendingForDataUrls(clone(data));
    out = sanitizeForSave(out);
    try {
      localStorage.setItem(LS_OVERRIDE, JSON.stringify(out));
    } catch (e) {
      throw new Error('Penyimpanan browser (localStorage) penuh. Hapus beberapa gambar, atau gunakan server lokal / GitHub untuk menyimpan.');
    }
    state.data = out;
    state.base = JSON.stringify(out);
    resetPendingAfterSave(false);
    state.overrideActive = true;
    state.dataSource = 'override';
    refresh();
    toast('Tersimpan di browser ini. Buka situs di browser yang sama untuk melihat hasilnya — pengunjung lain belum melihat perubahan ini.', 'ok');
  }

  async function saveGithub(data) {
    var packed = await collectUploads(clone(data));
    var out = sanitizeForSave(packed.data);
    var files = packed.files.slice();
    files.push({
      path: 'js/data.js',
      blob: new Blob([dataJsText(out)], { type: 'text/javascript;charset=utf-8' })
    });
    var stamp = new Date().toISOString().replace('T', ' ').slice(0, 16) + ' UTC';
    var res = await ghPublish(state.gh, files, 'Update data toko Sjim via Admin Panel (' + stamp + ')');
    state.data = out;
    state.base = JSON.stringify(out);
    resetPendingAfterSave(true);
    try { localStorage.removeItem(LS_OVERRIDE); } catch (e) {}
    state.overrideActive = false;
    refresh();
    toast('Ter-publish ke GitHub: ' + res.count + ' file, commit ' + String(res.sha).slice(0, 7) + '. Tunggu ±1 menit lalu buka situs & Ctrl+F5.', 'ok');
  }

  async function save() {
    if (state.busy || !state.data) return;
    var chk = validateConfig(state.data.config);
    if (!chk.ok) {
      toast(chk.error, 'err');
      if (state.view !== 'pengaturan') navigate('pengaturan');
      return;
    }
    state.data.config = chk.cfg;
    if (!isDirty()) {
      toast('Tidak ada perubahan untuk disimpan.');
      return;
    }
    state.busy = true;
    updateChrome();
    try {
      if (state.mode === 'github') await saveGithub(state.data);
      else if (state.mode === 'server') await saveServer(state.data);
      else await saveLocal(state.data);
    } catch (err) {
      if (window.console && console.error) console.error('[Sjim Admin] Gagal menyimpan:', err);
      toast((err && err.message) || 'Gagal menyimpan perubahan.', 'err');
    } finally {
      state.busy = false;
      updateChrome();
    }
  }

  // ---------- Export / Import / Reset ----------
  function downloadText(filename, text, mime) {
    var blob = new Blob([text], { type: mime || 'text/plain;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.style.display = 'none';
    document.body.appendChild(a);
    a.click();
    setTimeout(function () {
      try { if (a.parentNode) a.parentNode.removeChild(a); } catch (e) {}
      try { URL.revokeObjectURL(url); } catch (e) {}
    }, 1000);
  }
  function exportData(kind) {
    var chk = validateConfig(state.data.config);
    var src = clone(state.data);
    if (chk.ok) src.config = chk.cfg;
    var data = sanitizeForSave(src);
    if (kind === 'js') {
      downloadText('data.js', dataJsText(data), 'text/javascript;charset=utf-8');
      toast('File data.js diunduh. Ganti js/data.js dengan file ini untuk update manual.', 'ok');
    } else {
      downloadText('sjim-data.json', JSON.stringify(data, null, 2), 'application/json;charset=utf-8');
      toast('File sjim-data.json diunduh.', 'ok');
    }
  }
  function importFile() {
    var input = document.createElement('input');
    input.type = 'file';
    input.accept = '.js,.json,.txt,application/json,text/javascript';
    input.style.display = 'none';
    input.onchange = function () {
      var file = input.files && input.files[0];
      if (!file) { if (input.parentNode) input.parentNode.removeChild(input); return; }
      var fr = new FileReader();
      fr.onload = function () {
        var parsed;
        try {
          parsed = normalizeData(parseImported(String(fr.result || '')));
        } catch (err) {
          toast('Gagal import: ' + ((err && err.message) || 'format tidak dikenali.'), 'err');
          if (input.parentNode) input.parentNode.removeChild(input);
          return;
        }
        uiConfirm({
          title: 'Import data?',
          text: 'Isi editor akan diganti dengan data dari "' + file.name + '" (' + parsed.products.length + ' produk, ' + parsed.banners.length + ' banner, ' + parsed.categories.length + ' kategori). Perubahan belum tersimpan sampai kamu klik ' + saveButtonText() + '.',
          confirmText: 'Import & Ganti',
          danger: true
        }).then(function (ok) {
          if (ok) {
            state.data = parsed;
            state.filters.produkPage = 1;
            refresh();
            toast('Data diimport (' + parsed.products.length + ' produk). Klik ' + saveButtonText() + ' untuk menerapkan.', 'ok');
          }
        });
        if (input.parentNode) input.parentNode.removeChild(input);
      };
      fr.onerror = function () {
        toast('Gagal membaca file.', 'err');
        if (input.parentNode) input.parentNode.removeChild(input);
      };
      fr.readAsText(file);
    };
    document.body.appendChild(input);
    input.click();
  }
  async function fetchFileData() {
    try {
      var res = await fetch('../js/data.js?t=' + Date.now(), { cache: 'no-store' });
      if (res.ok) {
        var obj = parseImported(await res.text());
        return normalizeData(obj);
      }
    } catch (e) {}
    if (window.SJIM_DATA) return normalizeData(clone(window.SJIM_DATA));
    return null;
  }
  async function reloadFromFile() {
    var ok = await uiConfirm({
      title: 'Muat ulang dari js/data.js?',
      text: 'Semua perubahan di editor yang belum disimpan (termasuk gambar baru) akan dibuang dan diganti isi js/data.js.',
      confirmText: 'Muat Ulang',
      danger: true
    });
    if (!ok) return;
    var data = await fetchFileData();
    if (!data) { toast('Gagal memuat js/data.js.', 'err'); return; }
    state.data = data;
    state.base = JSON.stringify(state.data);
    state.dataSource = 'file';
    state.overrideActive = !!readOverride();
    state.filters.produkPage = 1;
    resetPendingAfterSave(false);
    refresh();
    toast('Data dimuat ulang dari js/data.js.', 'ok');
  }
  async function clearOverride() {
    var ok = await uiConfirm({
      title: 'Hapus salinan browser?',
      text: 'Data yang tersimpan di localStorage browser ini akan dihapus, sehingga situs & admin kembali memakai js/data.js.',
      confirmText: 'Hapus Salinan',
      danger: true
    });
    if (!ok) return;
    try { localStorage.removeItem(LS_OVERRIDE); } catch (e) {}
    state.overrideActive = false;
    if (state.dataSource === 'override') {
      var data = await fetchFileData();
      if (data) {
        state.data = data;
        state.base = JSON.stringify(state.data);
        state.dataSource = 'file';
        state.filters.produkPage = 1;
        resetPendingAfterSave(false);
      }
    }
    refresh();
    toast('Salinan browser dihapus. Situs kembali memakai js/data.js.', 'ok');
  }
  function refreshPreview() {
    var frame = $('previewFrame');
    if (frame) frame.src = '../index.html?t=' + Date.now();
    toast('Pratinjau dimuat ulang.');
  }

  // ---------- GitHub ----------
  function failGhConnect(msg, cfg) {
    state.ghBusy = false;
    state.ghForm = cfg || null;
    state.ghStatus = { ok: false, text: msg };
    refresh();
    toast(msg, 'err');
  }
  async function ghConnect() {
    if (state.ghBusy) return;
    var ownerEl = $('ghOwner'), repoEl = $('ghRepo'), branchEl = $('ghBranch'), tokenEl = $('ghToken');
    var cfg = {
      owner: trim(ownerEl && ownerEl.value),
      repo: trim(repoEl && repoEl.value),
      branch: trim(branchEl && branchEl.value) || 'main',
      token: trim(tokenEl && tokenEl.value) || state.gh.token,
      remember: true
    };
    if (!cfg.owner || !cfg.repo) return failGhConnect('Pemilik repo dan nama repo wajib diisi.', cfg);
    if (!/^[A-Za-z0-9_.-]+$/.test(cfg.owner) || !/^[A-Za-z0-9_.-]+$/.test(cfg.repo)) {
      return failGhConnect('Nama owner/repo hanya boleh berisi huruf, angka, titik, garis bawah, dan strip.', cfg);
    }
    if (!cfg.token) return failGhConnect('Token GitHub wajib diisi. Buat fine-grained token dengan izin Contents: Read and write.', cfg);
    state.ghBusy = true;
    state.ghForm = cfg;
    state.ghStatus = null;
    refresh();
    try {
      var info = await ghTest(cfg);
      state.gh = cfg;
      state.ghForm = null;
      state.ghBusy = false;
      state.ghStatus = null;
      saveGhConfig();
      detectMode();
      refresh();
      toast('GitHub terhubung: ' + info.repo + ' · branch ' + info.branch + ' · commit terakhir ' + String(info.commit || '').slice(0, 7) + (info.priv ? ' (repo privat)' : '') + '.', 'ok');
    } catch (err) {
      failGhConnect((err && err.message) || 'Gagal terhubung ke GitHub.', cfg);
    }
  }
  async function ghDisconnect() {
    if (!state.gh.token || state.ghBusy) return;
    var ok = await uiConfirm({
      title: 'Putuskan GitHub?',
      text: 'Token GitHub akan dihapus dari browser ini. Perubahan yang belum di-publish tidak ikut terkirim.',
      confirmText: 'Putuskan',
      danger: true
    });
    if (!ok) return;
    state.gh = { owner: state.gh.owner, repo: state.gh.repo, branch: state.gh.branch, token: '', remember: true };
    state.ghForm = null;
    state.ghStatus = null;
    saveGhConfig();
    detectMode();
    refresh();
    toast('GitHub diputuskan. Mode simpan sekarang: ' + (state.mode === 'server' ? 'server lokal' : 'browser lokal') + '.', 'ok');
  }

  // ---------- Aksi item ----------
  function toggleProductSold(id) {
    var p = findProduct(id);
    if (!p) return;
    p.sold = !p.sold;
    refresh();
    toast('"' + p.name + '" ditandai ' + (p.sold ? 'TERJUAL (SOLD)' : 'tersedia') + '. Klik ' + saveButtonText() + ' untuk menyimpan.', 'ok');
  }
  function dupProduct(id) {
    var list = state.data.products;
    var at = -1;
    for (var i = 0; i < list.length; i++) if (list[i].id === id) { at = i; break; }
    if (at === -1) return;
    var copy = clone(list[at]);
    copy.id = 'produk-' + uuid();
    copy.name = (copy.name || 'Akun Game') + ' (Copy)';
    copy.sold = false;
    list.splice(at + 1, 0, copy);
    refresh();
    toast('Produk diduplikat: ' + copy.name + '. Klik ' + saveButtonText() + ' untuk menyimpan.', 'ok');
  }
  function delProduct(id) {
    var p = findProduct(id);
    if (!p) return;
    uiConfirm({
      title: 'Hapus produk?',
      text: '"' + p.name + '" akan dihapus dari daftar. Perubahan baru tersimpan setelah klik ' + saveButtonText() + '.',
      confirmText: 'Hapus Produk',
      danger: true
    }).then(function (ok) {
      if (!ok) return;
      state.data.products = state.data.products.filter(function (x) { return x.id !== id; });
      refresh();
      toast('Produk dihapus dari editor. Klik ' + saveButtonText() + ' untuk menyimpan.', 'ok');
    });
  }
  function deleteSimpleItem(listName, id, opts) {
    var list = state.data[listName] || [];
    var idx = -1;
    for (var i = 0; i < list.length; i++) if (list[i].id === id) { idx = i; break; }
    if (idx === -1) return;
    uiConfirm({
      title: opts.title,
      text: opts.text(list[idx]),
      confirmText: opts.confirmText || 'Hapus',
      danger: true
    }).then(function (ok) {
      if (!ok) return;
      var cur = state.data[listName] || [];
      state.data[listName] = cur.filter(function (x) { return x.id !== id; });
      refresh();
      toast(opts.done + ' Klik ' + saveButtonText() + ' untuk menyimpan.', 'ok');
    });
  }
  function delBanner(id) {
    deleteSimpleItem('banners', id, {
      title: 'Hapus banner?', confirmText: 'Hapus Banner', done: 'Banner dihapus dari editor.',
      text: function (b) { return 'Banner "' + (b.alt || b.id) + '" akan dihapus dari slider beranda.'; }
    });
  }
  function delKategori(id) {
    deleteSimpleItem('categories', id, {
      title: 'Hapus kategori?', confirmText: 'Hapus Kategori', done: 'Kategori dihapus dari editor.',
      text: function (c) { return 'Kategori "' + c.label + '" akan dihapus. Produk dengan game tersebut tidak ikut terhapus, tapi tidak lagi punya kartu kategori.'; }
    });
  }
  function delGrup(id) {
    deleteSimpleItem('groups', id, {
      title: 'Hapus grup?', confirmText: 'Hapus Grup', done: 'Grup dihapus dari editor.',
      text: function (g) { return 'Grup "' + g.name + '" akan dihapus dari halaman #/grup.'; }
    });
  }
  function delRental(id) {
    deleteSimpleItem('rentals', id, {
      title: 'Hapus rental?', confirmText: 'Hapus Rental', done: 'Rental dihapus dari editor.',
      text: function (r) { return 'Rental "' + r.name + '" akan dihapus dari halaman Rental & kategori.'; }
    });
  }
  function delJapost(id) {
    deleteSimpleItem('japosts', id, {
      title: 'Hapus japost?', confirmText: 'Hapus Japost', done: 'Japost dihapus dari editor.',
      text: function (j) { return 'Japost "' + j.name + '" akan dihapus dari halaman Japost & kategori.'; }
    });
  }

  function handleAction(act, id) {
    switch (act) {
      case 'add-product': return openProductDrawer();
      case 'edit-product': return openProductDrawer(id);
      case 'sold-product': return toggleProductSold(id);
      case 'dup-product': return dupProduct(id);
      case 'del-product': return delProduct(id);
      case 'add-banner': return openBannerDrawer();
      case 'edit-banner': return openBannerDrawer(id);
      case 'del-banner': return delBanner(id);
      case 'add-kategori': return openKategoriDrawer();
      case 'edit-kategori': return openKategoriDrawer(id);
      case 'del-kategori': return delKategori(id);
      case 'add-grup': return openGrupDrawer();
      case 'edit-grup': return openGrupDrawer(id);
      case 'del-grup': return delGrup(id);
      case 'add-rental': return openRentalDrawer();
      case 'edit-rental': return openRentalDrawer(id);
      case 'del-rental': return delRental(id);
      case 'add-japost': return openJapostDrawer();
      case 'edit-japost': return openJapostDrawer(id);
      case 'del-japost': return delJapost(id);
      case 'apply-settings': return applySettings();
      case 'export-js': return exportData('js');
      case 'export-json': return exportData('json');
      case 'import-file': return importFile();
      case 'reload-file': return reloadFromFile();
      case 'clear-override': return clearOverride();
      case 'gh-save': return ghConnect();
      case 'gh-disconnect': return ghDisconnect();
      case 'refresh-preview': return refreshPreview();
      default: return undefined;
    }
  }

  // ======================================================================
  //  EVENT & INIT
  // ======================================================================
  function closestEl(node, selector) {
    while (node && node !== document) {
      if (node.nodeType === 1 && node.matches && node.matches(selector)) return node;
      node = node.parentNode;
    }
    return null;
  }
  function onContentClick(e) {
    var t = closestEl(e.target, '[data-act],[data-go]');
    if (!t) return;
    var go = t.getAttribute('data-go');
    if (go) { navigate(go); return; }
    var act = t.getAttribute('data-act');
    if (act === 'page-produk') {
      state.filters.produkPage = parseInt(t.getAttribute('data-page'), 10) || 1;
      paintProdukRegion();
      window.scrollTo(0, 0);
      return;
    }
    handleAction(act, t.getAttribute('data-id') || '');
  }
  function onContentInput(e) {
    var t = e.target;
    if (!t || t.nodeType !== 1) return;
    if (t.id === 'produkSearch') {
      state.filters.produkSearch = t.value;
      state.filters.produkPage = 1;
      paintProdukRegion();
      return;
    }
    if (t.getAttribute('data-cfg')) syncConfigInput(t);
  }
  function onContentChange(e) {
    var t = e.target;
    if (!t || t.nodeType !== 1) return;
    if (t.id === 'produkGame') {
      state.filters.produkGame = t.value;
      state.filters.produkPage = 1;
      paintProdukRegion();
      return;
    }
    if (t.id === 'produkStatus') {
      state.filters.produkStatus = t.value;
      state.filters.produkPage = 1;
      paintProdukRegion();
      return;
    }
    if (t.getAttribute('data-cfg')) syncConfigInput(t);
  }
  function onKeyDown(e) {
    if (e.key === 'Escape' || e.key === 'Esc' || e.keyCode === 27) {
      if (el.modal && !el.modal.hidden) { settleModal(false); return; }
      if (state.drawerOpen) { closeDrawer(); return; }
      if (document.body.classList.contains('adm-menu-open')) closeSideMenu();
    }
  }
  function bindEvents() {
    el.loginForm.addEventListener('submit', onLoginSubmit);
    el.nav.addEventListener('click', function (e) {
      var b = closestEl(e.target, 'button[data-view]');
      if (!b) return;
      navigate(b.getAttribute('data-view'));
    });
    el.btnSave.addEventListener('click', function () { save(); });
    el.drawerClose.addEventListener('click', closeDrawer);
    el.drawerOverlay.addEventListener('click', closeDrawer);
    el.modal.addEventListener('click', function (e) { if (e.target === el.modal) settleModal(false); });
    el.content.addEventListener('click', onContentClick);
    el.content.addEventListener('input', onContentInput);
    el.content.addEventListener('change', onContentChange);
    el.menuBtn.addEventListener('click', function () { document.body.classList.toggle('adm-menu-open'); });
    el.sideScrim.addEventListener('click', closeSideMenu);
    document.addEventListener('keydown', onKeyDown);
    window.addEventListener('hashchange', function () {
      if (el.app.hidden || !state.data) return;
      closeSideMenu();
      renderView();
    });
    window.addEventListener('beforeunload', function (e) {
      if (!el.app.hidden && state.data && isDirty()) {
        e.preventDefault();
        e.returnValue = '';
        return '';
      }
      return undefined;
    });
  }

  var booted = false;
  async function bootApp() {
    if (booted) return;
    booted = true;
    el.content.innerHTML = '<div class="adm-empty">' + ico('loader', 26) + '<b>Memuat data toko…</b><p>Menyambungkan ke penyimpanan…</p></div>';
    state.gh = loadGhConfig();
    var ov = readOverride();
    state.overrideActive = !!ov;
    state.serverAvailable = await checkServer();
    var data = null, source = 'file';
    if (state.serverAvailable) {
      try {
        data = await apiGetData();
        source = 'server';
      } catch (err) {
        data = null;
        state.serverAvailable = false;
      }
    }
    if (!data && ov) { data = ov; source = 'override'; }
    if (!data && window.SJIM_DATA) { data = window.SJIM_DATA; source = 'file'; }
    if (!data) {
      detectMode();
      el.viewTitle.textContent = 'Data tidak ditemukan';
      el.viewSub.textContent = 'js/data.js tidak bisa dibaca';
      el.content.innerHTML = '<div class="adm-empty">' + ico('alert', 26) + '<b>Data toko tidak ditemukan</b><p>Pastikan <code>js/data.js</code> ada di folder situs, lalu muat ulang halaman ini.</p></div>';
      updateChrome();
      return;
    }
    state.data = normalizeData(data);
    state.dataSource = source;
    state.base = JSON.stringify(state.data);
    detectMode();
    renderView();
  }

  function init() {
    grabEls();
    bindEvents();
    if (isAuthed()) {
      el.login.hidden = true;
      el.app.hidden = false;
      bootApp();
    } else {
      showLogin();
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
