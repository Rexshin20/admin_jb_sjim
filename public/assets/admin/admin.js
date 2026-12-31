/* ==========================================================================
   SJIM — Admin Panel (vanilla JS)
   Berjalan di atas Laravel 10 + MySQL. Data dibaca/ditulis lewat API
   /api/admin/* dan gambar di-upload ke storage publik Laravel.
   ========================================================================== */
(function () {
  'use strict';

  // ---------- Konfigurasi ----------
  var API_ADMIN = '/api/admin';
  var DATA_HEADER =
    '/* ============================================================\n' +
    '   SJIM — Data toko (export dari Admin Panel Sjim)\n' +
    '   File ini bisa di-import kembali lewat menu Pengaturan.\n' +
    '   ============================================================ */\n';
  var IMG_RULES = {
    product: { folder: 'uploads/products', prefix: 'produk', w: 800, h: 1000, quality: 0.8, aspect: 'is-cover' },
    banner: { folder: 'uploads/banners', prefix: 'banner', w: 1200, h: 400, quality: 0.82, aspect: 'is-banner' },
    category: { folder: 'uploads/categories', prefix: 'kategori', w: 512, h: 512, quality: 0.85, aspect: 'is-square' },
    group: { folder: 'uploads/groups', prefix: 'grup', w: 256, h: 256, quality: 0.85, aspect: 'is-square' },
    rental: { folder: 'uploads/rentals', prefix: 'rental', w: 800, h: 1000, quality: 0.8, aspect: 'is-cover' },
    japost: { folder: 'uploads/japosts', prefix: 'japost', w: 800, h: 1000, quality: 0.8, aspect: 'is-cover' }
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
    pending: {},              // path -> Blob (gambar baru, belum di-upload)
    pendingUrls: {},          // path -> objectURL untuk pratinjau
    filters: { produkSearch: '', produkGame: '', produkStatus: '', produkPage: 1 },
    drawerOpen: false,
    busy: false
  };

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

  // Nilai gambar siap pakai: path relatif di storage + pending blob (belum di-upload).
  function makeImageValue(processed, rule) {
    var path = rule.folder + '/' + rule.prefix + '-' + Date.now().toString(36) + '-' + rnd(4) + '.' + processed.ext;
    if (state.pendingUrls[path]) { try { URL.revokeObjectURL(state.pendingUrls[path]); } catch (e) {} }
    state.pending[path] = processed.blob;
    state.pendingUrls[path] = URL.createObjectURL(processed.blob);
    return path;
  }
  function imageSrc(value) {
    if (!value) return '';
    if (state.pendingUrls[value]) return state.pendingUrls[value];
    if (value.indexOf('uploads/') === 0) return '/storage/' + value;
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

  // ---------- API Laravel ----------
  function csrfToken() {
    var meta = document.querySelector('meta[name="csrf-token"]');
    return meta ? meta.getAttribute('content') : '';
  }
  async function apiJson(method, url, body) {
    var opts = {
      method: method,
      headers: { 'Accept': 'application/json', 'X-CSRF-TOKEN': csrfToken() },
      cache: 'no-store',
      credentials: 'same-origin'
    };
    if (body !== undefined) { opts.headers['Content-Type'] = 'application/json'; opts.body = JSON.stringify(body); }
    var res;
    try { res = await fetch(url, opts); }
    catch (e) { throw new Error('Tidak bisa terhubung ke server. Periksa koneksi lalu coba lagi.'); }
    var json = null;
    try { json = await res.json(); } catch (e) {}
    if (res.status === 401) {
      location.href = '/login';
      throw new Error('Sesi habis. Silakan masuk kembali.');
    }
    if (res.status === 419) throw new Error('Sesi kedaluwarsa. Muat ulang halaman lalu coba lagi.');
    if (!res.ok || !json || json.ok === false) {
      var msg = (json && (json.error || json.message)) || ('Server error ' + res.status);
      throw new Error(msg);
    }
    return json;
  }
  function apiGetData() { return apiJson('GET', API_ADMIN + '/data').then(function (r) { return r.data; }); }
  function apiSaveData(data) { return apiJson('POST', API_ADMIN + '/data', { data: data }); }
  function apiUpload(files) {
    var payload = [];
    for (var i = 0; i < files.length; i++) payload.push({ path: files[i].path, base64: files[i].base64 });
    return apiJson('POST', API_ADMIN + '/upload', { files: payload });
  }

  // ---------- DOM refs ----------
  var el = {};
  function grabEls() {
    el.app = $('admApp'); el.nav = $('admNav'); el.side = $('admSide'); el.sideScrim = $('sideScrim'); el.menuBtn = $('menuBtn');
    el.viewTitle = $('viewTitle'); el.viewSub = $('viewSub'); el.content = $('admContent');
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
  function updateChrome() {
    if (!state.data) return;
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
  var autoSaveTimer = null;
  function scheduleAutoSave() {
    if (!state.data) return;
    if (!validateConfig(state.data.config).ok) return;
    clearTimeout(autoSaveTimer);
    autoSaveTimer = setTimeout(function () {
      if (!isDirty()) return;
      if (state.busy) { scheduleAutoSave(); return; }
      if (state.drawerOpen) return;
      save();
    }, 800);
  }
  function refresh() {
    // Gambar ulang tampilan saat data berubah dari modal/drawer (scroll dipertahankan).
    renderView(true);
    scheduleAutoSave();
  }

  // ---------- Navigasi / view ----------
  var VIEW_META = {
    dashboard: { title: 'Dashboard', sub: 'Ringkasan toko & status publikasi' },
    produk: { title: 'Produk / Stock Akun', sub: 'Kelola akun, harga, spesifikasi, dan gambar' },
    banner: { title: 'Banner', sub: 'Slider promo di bagian atas beranda' },
    kategori: { title: 'Jenis Game', sub: 'Master data game untuk produk, rental, dan japost' },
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
    if (el.nav) {
      Array.prototype.forEach.call(el.nav.querySelectorAll('button[data-view]'), function (b) {
        b.classList.toggle('active', b.getAttribute('data-view') === state.view);
      });
    }
    var fn = VIEW_RENDER[state.view];
    if (el.content) el.content.innerHTML = (fn ? fn() : '');
    var binder = VIEW_BIND[state.view];
    if (binder) binder();
    updateChrome();
    if (!keepScroll) window.scrollTo(0, 0);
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
    checks.push('<li><span class="dot ok"></span><div><b>Data toko aktif.</b> Produk, banner, kategori, grup, rental, japost, dan pengaturan tersimpan otomatis di server Sjim.</div></li>');
    if (waPlaceholder) {
      checks.push('<li><span class="dot warn"></span><div><b>Nomor WhatsApp masih placeholder</b> (<code>6281234567890</code>). Ganti di <b>Pengaturan → Info Toko &amp; WhatsApp</b>.</div></li>');
    } else {
      checks.push('<li><span class="dot ok"></span><div>Nomor WhatsApp utama: <code>' + esc(cfg.waNumber) + '</code>.</div></li>');
    }
    var noImage = d.products.filter(function (p) { return !p.image; }).length;
    if (noImage) checks.push('<li><span class="dot warn"></span><div><b>' + noImage + ' produk tanpa gambar utama.</b> Lengkapi lewat menu Produk.</div></li>');
    checks.push('<li><span class="dot' + (d.rentals.length ? ' ok' : '') + '"></span><div><b>Rental:</b> ' + d.rentals.length + ' item · <b>Japost:</b> ' + d.japosts.length + ' item.' + (d.rentals.length ? '' : ' Halaman Rental masih menampilkan empty state.') + '</div></li>');
    checks.push('<li><span class="dot ok"></span><div>Gambar produk tersimpan di server Sjim dan otomatis dioptimalkan.</div></li>');

    function stat(cls, icon, label, value, sub) {
      return '<div class="adm-stat ' + cls + '"><span class="adm-stat-ico">' + ico(icon, 18) + '</span>' +
        '<div class="adm-stat-label">' + label + '</div><div class="adm-stat-value">' + value + '</div><div class="adm-stat-sub">' + sub + '</div></div>';
    }

    return '<div class="adm-stats">' +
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
            '<div class="adm-callout">' + ico('info', 16) + '<div>Gambar produk/banner yang di-upload otomatis dipotong &amp; dikompres ke <b>WebP</b> di browser, lalu disimpan di server Sjim saat data disimpan.</div></div>' +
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
    return '<div class="adm-toolbar">' +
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
    return '<div class="adm-callout" style="margin-bottom:16px">' + ico('info', 16) +
        '<div>Banner tampil sebagai <b>slider otomatis</b> di atas beranda. Rasio disarankan <b>3:1</b> (1200×400 px); gambar yang di-upload otomatis dipotong &amp; dikompres ke WebP.</div></div>' +
      '<div class="adm-toolbar"><span class="adm-count-note">' + items.length + ' banner</span><span class="adm-spacer"></span>' +
        '<button type="button" class="adm-btn adm-btn--primary" data-act="add-banner">' + ico('plus', 16) + ' Tambah Banner</button></div>' +
      body;
  };

  // ---------- Jenis Game ----------
  VIEW_RENDER.kategori = function () {
    var items = state.data.categories;
    var body;
    if (items.length) {
      body = '<div class="adm-cards">' + items.map(function (c) {
        var count = state.data.products.filter(function (p) { return p.categoryId === c.id || (!p.categoryId && p.game === c.label); }).length;
        return '<article class="adm-media-card">' +
          '<div class="adm-media-preview is-square">' + (c.image ? '<img src="' + esc(imageSrc(c.image)) + '" alt="" loading="lazy">' : '') + '</div>' +
          '<div class="adm-media-body"><b>' + esc(c.label) + '</b></div>' +
          '<div class="adm-media-foot"><span class="adm-pill adm-pill--game">' + count + ' produk</span><span>' +
            '<button type="button" class="adm-icon-btn" data-act="edit-kategori" data-id="' + esc(c.id) + '" title="Edit jenis game" aria-label="Edit jenis game">' + ico('edit', 16) + '</button>' +
            '<button type="button" class="adm-icon-btn is-danger" data-act="del-kategori" data-id="' + esc(c.id) + '" title="Hapus jenis game" aria-label="Hapus jenis game">' + ico('trash', 16) + '</button>' +
          '</span></div></article>';
      }).join('') + '</div>';
    } else {
      body = '<div class="adm-empty">' + ico('box', 26) + '<b>Belum ada jenis game</b><p>Tambahkan game seperti Free Fire, Mobile Legends, atau Roblox.</p>' +
        '<button type="button" class="adm-btn adm-btn--primary" data-act="add-kategori">' + ico('plus', 16) + ' Tambah Jenis Game</button></div>';
    }
    return '<div class="adm-toolbar"><span class="adm-count-note">' + items.length + ' game</span><span class="adm-spacer"></span>' +
        '<button type="button" class="adm-btn adm-btn--primary" data-act="add-kategori">' + ico('plus', 16) + ' Tambah Jenis Game</button></div>' +
      body;
  };

  // ---------- Grup ----------
  function isInternalUrl(url) { return String(url || '').charAt(0) === '#'; }
  VIEW_RENDER.grup = function () {
    var items = state.data.groups;
    var body;
    if (items.length) {
      body = '<div class="adm-table-wrap"><table class="adm-table"><thead><tr>' +
          '<th>Grup</th><th>Link WhatsApp</th><th class="col-actions">Aksi</th></tr></thead><tbody>' +
        items.map(function (g) {
          return '<tr>' +
            '<td><div class="adm-prod"><span class="adm-thumb adm-thumb--sq"><img src="' + esc(imageSrc(g.image || 'assets/img/group-icon.png')) + '" alt="" loading="lazy"></span>' +
              '<div class="adm-prod-name">' + esc(g.name) + '</div></div></td>' +
            '<td style="max-width:420px"><div class="adm-prod-sub" style="max-width:420px;-webkit-line-clamp:2;overflow-wrap:anywhere">' + esc(g.url) + '</div></td>' +
            '<td class="col-actions">' +
              '<button type="button" class="adm-icon-btn" data-act="edit-grup" data-id="' + esc(g.id) + '" title="Edit grup" aria-label="Edit grup">' + ico('edit', 16) + '</button>' +
              '<button type="button" class="adm-icon-btn is-danger" data-act="del-grup" data-id="' + esc(g.id) + '" title="Hapus grup" aria-label="Hapus grup">' + ico('trash', 16) + '</button>' +
            '</td></tr>';
        }).join('') + '</tbody></table></div>';
    } else {
      body = '<div class="adm-empty">' + ico('users', 26) + '<b>Belum ada grup</b><p>Tambahkan link grup WhatsApp.</p>' +
        '<button type="button" class="adm-btn adm-btn--primary" data-act="add-grup">' + ico('plus', 16) + ' Tambah Grup</button></div>';
    }
    return '<div class="adm-toolbar"><span class="adm-count-note">' + items.length + ' grup</span><span class="adm-spacer"></span>' +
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
    return '<div class="adm-callout" style="margin-bottom:16px">' + ico('info', 16) +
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
    return '<div class="adm-callout" style="margin-bottom:16px">' + ico('info', 16) +
        '<div>Item tampil di halaman <code>#/japost</code> (bisa dicari &amp; difilter game) dan di tab <b>Japost</b> halaman kategori sesuai field Game.</div></div>' +
      '<div class="adm-toolbar"><span class="adm-count-note">' + items.length + ' japost</span><span class="adm-spacer"></span>' +
        '<button type="button" class="adm-btn adm-btn--primary" data-act="add-japost">' + ico('plus', 16) + ' Tambah Japost</button></div>' +
      body;
  };

  // ---------- Pengaturan ----------
  VIEW_RENDER.pengaturan = function () {
    var c = state.data.config;
    function field(key, label, opts) {
      opts = opts || {};
      return '<label class="adm-field' + (opts.span ? ' span-2' : '') + '"><span>' + esc(label) + '</span>' +
        '<input type="' + (opts.type || 'text') + '" data-cfg="' + key + '"' +
        (opts.inputmode ? ' inputmode="' + opts.inputmode + '"' : '') +
        (opts.min != null ? ' min="' + opts.min + '" max="' + opts.max + '"' : '') +
        ' value="' + esc(c[key] == null ? '' : c[key]) + '"' +
        (opts.placeholder ? ' placeholder="' + esc(opts.placeholder) + '"' : '') + '>' +
        (opts.help ? '<small>' + opts.help + '</small>' : '') +
        '</label>';
    }

    return '<section class="adm-card"><div class="adm-card-head"><div><h2>Info Toko</h2><p>Nama brand dan nomor WhatsApp</p></div></div>' +
      '<div class="adm-card-body">' +
        '<div class="adm-form-grid">' +
          field('brandName', 'Nama brand') +
          field('domain', 'Domain (ticker)') +
          field('waNumber', 'Nomor WhatsApp utama', { inputmode: 'numeric', placeholder: '62xxxxxxxxxx', help: 'Untuk tombol Pesan, Tawar, dan footer. Format 62xxx tanpa + / spasi.' }) +
          field('japostWaNumber', 'Nomor WhatsApp Japost', { inputmode: 'numeric', placeholder: '62xxxxxxxxxx' }) +
          field('csNumber', 'Nomor WhatsApp Customer Service', { inputmode: 'numeric', placeholder: '62xxxxxxxxxx' }) +
        '</div>' +
      '</div></section>' +
      '<section class="adm-card" style="margin-top:18px"><div class="adm-card-head"><div><h2>Akun Admin</h2><p>Nama, email, dan kata sandi login</p></div></div>' +
        '<div class="adm-card-body">' +
          '<div class="adm-form-grid">' +
            '<label class="adm-field"><span>Nama admin</span>' +
              '<input type="text" id="accName" autocomplete="name" value="' + esc(metaContent('admin-name')) + '" placeholder="Nama admin"></label>' +
            '<label class="adm-field"><span>Email admin</span>' +
              '<input type="email" id="accEmail" autocomplete="email" value="' + esc(metaContent('admin-email')) + '" placeholder="admin@contoh.com"></label>' +
            '<div class="adm-section-title span-2" style="margin:4px 0 0">Ganti Kata Sandi</div>' +
            '<label class="adm-field"><span>Kata sandi baru</span>' +
              '<input type="password" id="pwNew" autocomplete="new-password" placeholder="Minimal 8 karakter"></label>' +
            '<label class="adm-field"><span>Konfirmasi kata sandi baru</span>' +
              '<input type="password" id="pwConfirm" autocomplete="new-password" placeholder="Ulangi kata sandi baru"></label>' +
            '<div class="span-2" style="display:flex;justify-content:flex-end"><button type="button" class="adm-btn adm-btn--sm adm-btn--primary" data-act="save-account">' + ico('save', 14) + ' Simpan Perubahan</button></div>' +
          '</div>' +
          '<p class="adm-help" style="margin-top:10px">Kosongkan kolom kata sandi jika hanya ingin mengganti nama atau email.</p>' +
        '</div>' +
      '</section>' +
      '<details class="adm-card adm-details" style="margin-top:18px">' +
        '<summary><b>Pengaturan lanjutan</b><span class="adm-help">Halaman, jumlah produk, panel grup</span></summary>' +
        '<div class="adm-card-body">' +
          '<div class="adm-form-grid">' +
            field('perPage', 'Produk per halaman (stock)', { type: 'number', min: 1, max: 100 }) +
            field('searchPerPage', 'Hasil per halaman (pencarian)', { type: 'number', min: 1, max: 60 }) +
            field('homeStockCount', 'Jumlah produk di beranda', { type: 'number', min: 1, max: 100 }) +
            field('groupTitle', 'Judul panel grup di beranda', { span: true }) +
            '<label class="adm-field span-2"><span>Deskripsi panel grup di beranda</span><textarea data-cfg="groupDesc" rows="2">' + esc(c.groupDesc) + '</textarea></label>' +
          '</div>' +
        '</div>' +
      '</details>';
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
    var cats = Array.isArray(state.data.categories) ? state.data.categories : [];
    var matchedCat = null;
    for (var ci = 0; ci < cats.length; ci++) {
      if ((draft.categoryId && cats[ci].id === draft.categoryId) ||
          (!draft.categoryId && draft.game && cats[ci].label.toLowerCase() === String(draft.game).toLowerCase())) {
        matchedCat = cats[ci];
        break;
      }
    }
    var selectedCatId = matchedCat ? matchedCat.id : (cats[0] ? cats[0].id : '');
    var badgeList = '<datalist id="badgeList">' + BADGE_OPTIONS.map(function (b) { return '<option value="' + esc(b) + '">'; }).join('') + '</datalist>';

    var body =
      '<p class="adm-form-err" id="prodErr" hidden></p>' +
      '<div class="adm-section-title">Informasi Produk</div>' +
      '<div class="adm-form-grid">' +
        '<label class="adm-field span-2"><span>Nama produk / akun *</span>' +
          '<input type="text" data-f="name" value="' + esc(draft.name) + '" placeholder="Contoh: MLBB PELAJAR" maxlength="120" autocomplete="off"></label>' +
        '<label class="adm-field"><span>Jenis Game *</span><select data-f="categoryId">' +
          cats.map(function (c) { return '<option value="' + esc(c.id) + '"' + (c.id === selectedCatId ? ' selected' : '') + '>' + esc(c.label) + '</option>'; }).join('') +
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
      '<div class="adm-form-grid" style="align-items:start">' +
        '<div class="adm-field"><span class="adm-label">Gambar utama (cover) *</span>' + pickerHTML('image', draft.image, 'product') + '</div>' +
        '<div class="adm-field"><span class="adm-label">Galeri foto tambahan</span>' +
          '<div class="adm-gallery" id="prodGallery"></div>' +
          '<small style="margin-top:6px">Tampil sebagai thumbnail di halaman detail (maks 8 foto).</small></div>' +
      '</div>';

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
          var chosenCatId = trim(readF('categoryId'));
          var chosenCat = null;
          for (var cIdx = 0; cIdx < cats.length; cIdx++) {
            if (cats[cIdx].id === chosenCatId) { chosenCat = cats[cIdx]; break; }
          }
          item.categoryId = chosenCat ? chosenCat.id : (cats[0] ? cats[0].id : '');
          item.game = chosenCat ? chosenCat.label : (cats[0] ? cats[0].label : '');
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
          toast((isNew ? 'Produk ditambahkan di urutan paling atas.' : 'Perubahan produk diterapkan.') + ' Menyimpan otomatis…', 'ok');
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
          toast((isNew ? 'Banner ditambahkan.' : 'Banner diperbarui.') + ' Menyimpan otomatis…', 'ok');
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
        '<label class="adm-field span-2"><span>Nama game *</span>' +
          '<input type="text" data-f="label" value="' + esc(draft.label || '') + '" placeholder="Contoh: Free Fire" maxlength="40" autocomplete="off">' +
        '</label>' +
        '<div class="adm-field span-2"><span class="adm-label">Gambar game</span>' + pickerHTML('image', draft.image, 'category') + '</div>' +
      '</div>';

    openDrawer({
      eyebrow: isNew ? 'Jenis game baru' : 'Edit jenis game',
      title: isNew ? 'Tambah Jenis Game' : (draft.label || 'Edit Jenis Game'),
      body: body,
      foot: drawerFootHTML(isNew ? 'Tambah Jenis Game' : 'Simpan Perubahan'),
      onMount: function (root) {
        bindPicker(root, 'image', 'category');
        bindDrawerActions(root, function () {
          var label = trim(readField(root, 'label'));
          if (!label) return showFormError(root, 'Nama game wajib diisi.');
          var cid = isNew ? ('category-' + slugify(label)) : (draft.id || ('category-' + slugify(label)));
          if (isNew) {
            var baseCid = cid, suffix = 2;
            while (state.data.categories.some(function (c) { return c.id === cid; })) {
              cid = baseCid + '-' + suffix++;
            }
          }
          var slug = isNew ? slugify(label) : (draft.slug || slugify(label));
          var item = clone(draft);
          item.id = cid;
          item.label = label;
          item.slug = slug;
          item.image = readField(root, 'image') || '';
          if (isNew) state.data.categories.push(item); else {
            var oldLabel = state.data.categories[idx].label;
            var oldId = state.data.categories[idx].id;
            state.data.categories[idx] = item;
            // Sinkronkan label game pada semua produk, rental, dan japost.
            (state.data.products || []).forEach(function (p) {
              if (p.categoryId === oldId || p.categoryId === item.id || (!p.categoryId && p.game === oldLabel)) {
                p.categoryId = item.id;
                p.game = item.label;
              }
            });
            (state.data.rentals || []).forEach(function (r) {
              if (r.game === oldLabel) r.game = item.label;
            });
            (state.data.japosts || []).forEach(function (j) {
              if (j.game === oldLabel) j.game = item.label;
            });
          }
          closeDrawer();
          refresh();
          toast((isNew ? 'Jenis game ditambahkan.' : 'Jenis game diperbarui.') + ' Menyimpan otomatis…', 'ok');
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
        '<label class="adm-field span-2"><span>Nama grup *</span>' +
          '<input type="text" data-f="name" value="' + esc(draft.name || '') + '" placeholder="Contoh: GRUP TERBUKA 1-30" maxlength="80" autocomplete="off"></label>' +
        '<label class="adm-field span-2"><span>Link WhatsApp *</span>' +
          '<input type="text" data-f="url" value="' + esc(draft.url || '') + '" placeholder="https://chat.whatsapp.com/... atau https://wa.me/628xxx" autocomplete="off" spellcheck="false"></label>' +
        '<div class="adm-field span-2"><span class="adm-label">Ikon grup (opsional)</span>' + pickerHTML('image', draft.image || '', 'group') + '</div>' +
      '</div>';

    openDrawer({
      eyebrow: isNew ? 'Grup baru' : 'Edit grup',
      title: isNew ? 'Tambah Grup' : (draft.name || 'Edit Grup'),
      body: body,
      foot: drawerFootHTML(isNew ? 'Tambah Grup' : 'Simpan Perubahan'),
      onMount: function (root) {
        bindPicker(root, 'image', 'group');
        bindDrawerActions(root, function () {
          var name = trim(readField(root, 'name'));
          if (!name) return showFormError(root, 'Nama grup wajib diisi.');
          var url = trim(readField(root, 'url'));
          if (!url) return showFormError(root, 'Link WhatsApp wajib diisi.');
          if (url.charAt(0) !== '#' && !/^https?:\/\//i.test(url)) {
            return showFormError(root, 'Link harus diawali https://');
          }
          var item = clone(draft);
          item.name = name;
          item.url = url;
          item.internal = isInternalUrl(url);
          item.image = readField(root, 'image') || '';
          if (isNew) state.data.groups.push(item); else state.data.groups[idx] = item;
          closeDrawer();
          refresh();
          toast((isNew ? 'Grup ditambahkan.' : 'Grup diperbarui.') + ' Menyimpan otomatis…', 'ok');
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
        '<label class="adm-field"><span>Jenis Game *</span><select data-f="game">' +
          games.map(function (g) { return '<option value="' + esc(g) + '"' + (g === game ? ' selected' : '') + '>' + esc(g) + '</option>'; }).join('') +
        '</select></label>' +
        '<label class="adm-field"><span>Harga sewa / hari *</span>' +
          '<span class="adm-money"><span>Rp</span><input type="text" inputmode="numeric" data-f="price" value="' + esc(draft.price ? fmtNum(draft.price) : '') + '" placeholder="50.000" autocomplete="off"></span></label>' +
        '<div class="span-2"><label class="adm-toggle"><input type="checkbox" data-f="booking"' + (draft.booking || draft.status === 'booking' ? ' checked' : '') + '>' +
          '<span class="track"></span><span><b>Sedang booking</b><small>Jika aktif, akun tampil dengan label Booking &amp; masuk filter Booking di halaman Rental.</small></span></label></div>' +
        '<div class="adm-field span-2"><span class="adm-label">Gambar akun *</span>' + pickerHTML('image', draft.image || '', 'rental') + '</div>' +
      '</div>';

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
          toast((isNew ? 'Rental ditambahkan.' : 'Rental diperbarui.') + ' Menyimpan otomatis…', 'ok');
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
        '<label class="adm-field"><span>Jenis Game *</span><select data-f="game">' +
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
          toast((isNew ? 'Japost ditambahkan.' : 'Japost diperbarui.') + ' Menyimpan otomatis…', 'ok');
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
  function resetPendingAfterSave() {
    var urls = state.pendingUrls || {};
    Object.keys(urls).forEach(function (path) {
      try { URL.revokeObjectURL(urls[path]); } catch (e) {}
    });
    state.pending = {};
    state.pendingUrls = {};
  }

  function metaContent(name) {
    var meta = document.querySelector('meta[name="' + name + '"]');
    return meta ? (meta.getAttribute('content') || '') : '';
  }
  function setMetaContent(name, value) {
    var meta = document.querySelector('meta[name="' + name + '"]');
    if (meta) meta.setAttribute('content', value || '');
  }
  function applyAccountUI(account) {
    if (!account) return;
    if (account.name != null) {
      setMetaContent('admin-name', account.name);
      var nameEls = document.querySelectorAll('.ta-user-name');
      for (var i = 0; i < nameEls.length; i++) nameEls[i].textContent = account.name;
      var avatar = document.querySelector('.ta-avatar');
      if (avatar) avatar.textContent = String(account.name || 'A').trim().charAt(0).toUpperCase() || 'A';
    }
    if (account.email != null) setMetaContent('admin-email', account.email);
  }

  async function saveAccount() {
    var nameEl = document.getElementById('accName');
    var emailEl = document.getElementById('accEmail');
    var neu = document.getElementById('pwNew');
    var conf = document.getElementById('pwConfirm');
    if (!nameEl || !emailEl || !neu || !conf) return;
    var name = nameEl.value.trim();
    var email = emailEl.value.trim();
    var n = neu.value, cf = conf.value;
    if (!name) { toast('Nama admin wajib diisi.', 'err'); nameEl.focus(); return; }
    if (!/^\S+@\S+\.\S+$/.test(email)) { toast('Format email tidak valid.', 'err'); emailEl.focus(); return; }
    var payload = { name: name, email: email };
    if (n || cf) {
      if (n.length < 8) { toast('Kata sandi baru minimal 8 karakter.', 'err'); neu.focus(); return; }
      if (n !== cf) { toast('Konfirmasi kata sandi baru tidak cocok.', 'err'); conf.focus(); return; }
      payload.new_password = n;
      payload.new_password_confirmation = cf;
    }
    try {
      var res = await apiJson('POST', API_ADMIN + '/account', payload);
      applyAccountUI(res.account || { name: name, email: email });
      neu.value = ''; conf.value = '';
      toast((res && res.message) || 'Akun berhasil diperbarui.', 'ok');
    } catch (err) {
      toast((err && err.message) || 'Gagal memperbarui akun.', 'err');
    }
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
    var saved = await apiSaveData(out);
    state.data = normalizeData(saved.data || out);
    state.base = JSON.stringify(state.data);
    resetPendingAfterSave();
    if (state.view === 'pengaturan') updateChrome(); else refresh();
    toast('Tersimpan' + (uploaded ? ' + ' + uploaded + ' gambar diunggah' : '') + '.', 'ok');
  }

  async function save() {
    if (state.busy || !state.data) return;
    var chk = validateConfig(state.data.config);
    if (!chk.ok) {
      toast(chk.error, 'err');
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
      await saveServer(state.data);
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
          text: 'Isi editor akan diganti dengan data dari "' + file.name + '" (' + parsed.products.length + ' produk, ' + parsed.banners.length + ' banner, ' + parsed.categories.length + ' kategori). Perubahan langsung disimpan otomatis setelah diimport.',
          confirmText: 'Import & Ganti',
          danger: true
        }).then(function (ok) {
          if (ok) {
            state.data = parsed;
            state.filters.produkPage = 1;
            refresh();
            toast('Data diimport (' + parsed.products.length + ' produk). Menyimpan otomatis…', 'ok');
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
  async function reloadFromApi() {
    var ok = await uiConfirm({
      title: 'Muat ulang data toko?',
      text: 'Semua perubahan di editor yang belum disimpan (termasuk gambar baru) akan dibuang dan diganti data terbaru dari server.',
      confirmText: 'Muat Ulang',
      danger: true
    });
    if (!ok) return;
    try {
      state.data = normalizeData(await apiGetData());
      state.base = JSON.stringify(state.data);
      state.filters.produkPage = 1;
      resetPendingAfterSave();
      refresh();
      toast('Data dimuat ulang dari server.', 'ok');
    } catch (err) {
      toast((err && err.message) || 'Gagal memuat data dari server.', 'err');
    }
  }

  // ---------- Aksi item ----------
  function toggleProductSold(id) {
    var p = findProduct(id);
    if (!p) return;
    p.sold = !p.sold;
    refresh();
    toast('"' + p.name + '" ditandai ' + (p.sold ? 'TERJUAL (SOLD)' : 'tersedia') + '. Menyimpan otomatis…', 'ok');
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
    toast('Produk diduplikat: ' + copy.name + '. Menyimpan otomatis…', 'ok');
  }
  function delProduct(id) {
    var p = findProduct(id);
    if (!p) return;
    uiConfirm({
      title: 'Hapus produk?',
      text: '"' + p.name + '" akan dihapus dari daftar dan langsung disimpan otomatis.',
      confirmText: 'Hapus Produk',
      danger: true
    }).then(function (ok) {
      if (!ok) return;
      state.data.products = state.data.products.filter(function (x) { return x.id !== id; });
      refresh();
      toast('Produk dihapus dari editor. Menyimpan otomatis…', 'ok');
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
      toast(opts.done + ' Menyimpan otomatis…', 'ok');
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
      case 'export-js': return exportData('js');
      case 'export-json': return exportData('json');
      case 'import-file': return importFile();
      case 'reload-file': return reloadFromApi();
      case 'save-account': return saveAccount();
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
    if (t.getAttribute('data-cfg')) { syncConfigInput(t); scheduleAutoSave(); }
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
    if (t.getAttribute('data-cfg')) { syncConfigInput(t); scheduleAutoSave(); }
  }
  function onKeyDown(e) {
    if (e.key === 'Escape' || e.key === 'Esc' || e.keyCode === 27) {
      if (el.modal && !el.modal.hidden) { settleModal(false); return; }
      if (state.drawerOpen) { closeDrawer(); return; }
      if (document.body.classList.contains('adm-menu-open')) closeSideMenu();
    }
  }
  function bindEvents() {
    if (el.nav) el.nav.addEventListener('click', function (e) {
      var b = closestEl(e.target, 'button[data-view]');
      if (!b) return;
      navigate(b.getAttribute('data-view'));
    });
    el.drawerClose.addEventListener('click', closeDrawer);
    el.drawerOverlay.addEventListener('click', closeDrawer);
    el.modal.addEventListener('click', function (e) { if (e.target === el.modal) settleModal(false); });
    el.content.addEventListener('click', onContentClick);
    el.content.addEventListener('input', onContentInput);
    el.content.addEventListener('change', onContentChange);
    if (el.menuBtn) el.menuBtn.addEventListener('click', function () { document.body.classList.toggle('adm-menu-open'); });
    if (el.sideScrim) el.sideScrim.addEventListener('click', closeSideMenu);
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
    el.content.innerHTML = '<div class="adm-empty">' + ico('loader', 26) + '<b>Memuat data toko…</b><p>Menyiapkan data…</p></div>';
    try {
      state.data = normalizeData(await apiGetData());
    } catch (err) {
      el.viewTitle.textContent = 'Gagal memuat data';
      el.viewSub.textContent = 'Tidak bisa memuat data toko';
      el.content.innerHTML = '<div class="adm-empty">' + ico('alert', 26) + '<b>Data toko tidak bisa dimuat</b><p>' + esc((err && err.message) || 'Coba muat ulang halaman ini.') + '</p></div>';
      updateChrome();
      return;
    }
    state.base = JSON.stringify(state.data);
    renderView();
  }

  function init() {
    grabEls();
    bindEvents();
    // Sembunyikan gambar yang gagal dimuat (mis. path aset situs lama) agar tidak tampil kotak rusak.
    document.addEventListener('error', function (e) {
      var img = e.target;
      if (img && img.tagName === 'IMG') img.style.visibility = 'hidden';
    }, true);
    bootApp();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
