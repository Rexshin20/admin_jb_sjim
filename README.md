# Sjim Admin — Laravel 10 + MySQL

Admin panel toko Sjim yang semula berupa halaman statis (`index.html` + `admin.js` + `admin.css` dengan data di `js/data.js`) dikonversi menjadi aplikasi **Laravel 10**, **PHP 8.1**, dan **MySQL**. Tampilan admin dipertahankan sama; yang berubah adalah lapisan penyimpanan datanya.

## Stack

| Bagian | Teknologi |
| --- | --- |
| Framework | Laravel 10 |
| PHP | 8.1 |
| Database | MySQL 8 |
| UI admin | Vanilla JS + CSS lama (`public/admin/`) |
| Auth | Session login Laravel (`users` table) |

## Struktur penting

```
app/
  Http/Controllers/
    AuthController.php            # login / logout
    AdminController.php           # halaman panel admin
    Api/AdminDataController.php   # GET/POST /api/admin/data
    Api/UploadController.php      # POST /api/admin/upload (gambar WebP/PNG/JPG)
    Api/PublicDataController.php  # GET /api/public/data (untuk situs utama)
    Api/HealthController.php      # GET /api/health
  Models/                          # Product, Category, Banner, Group, Rental, Japost, Setting, User
  Services/StoreDataService.php    # jembatan JSON admin panel <-> tabel MySQL
database/
  migrations/                      # skema tabel toko
  seeders/                         # user admin default + pengaturan awal
  scripts/import_legacy_sjim.php    # impor data dari database percobaan lama
resources/views/
  auth/login.blade.php             # halaman login
  admin/index.blade.php            # shell panel admin
public/assets/admin/                  # admin.css & admin.js hasil adaptasi
legacy-static/                     # file statis versi lama (arsip)
routes/web.php                     # login, panel, API admin
routes/api.php                     # API publik + health
```

## Setup

Prasyarat: PHP 8.1+, Composer, MySQL (mis. bawaan Laragon).

```bash
# 1. Install dependency
composer install

# 2. Siapkan environment
copy .env.example .env
php artisan key:generate

# 3. Buat database lalu sesuaikan .env
#    DB_DATABASE=sjim_laravel
#    DB_USERNAME=root
#    DB_PASSWORD=

# 4. Skema + akun admin default + pengaturan awal
php artisan migrate --seed

# 5. Folder gambar publik
php artisan storage:link

# 6. Jalankan
php artisan serve
```

Buka `http://localhost:8000`.

- `/admin` — dashboard admin (statistik, status sistem, produk terbaru)
- `/admin/manage` — editor data (produk, banner, kategori, grup, rental, japost, pengaturan)

**Akun admin default**

- Email: `admin@sjim.local`
- Kata sandi: `sjim2026`

Ganti kata sandi:

```bash
# ubah ADMIN_PASSWORD di .env, lalu:
php artisan db:seed --class=AdminUserSeeder
```

## API

| Method | Endpoint | Auth | Keterangan |
| --- | --- | --- | --- |
| GET | `/api/health` | — | Status aplikasi |
| GET | `/api/public/data` | — | Semua data toko (JSON) untuk situs utama |
| GET | `/api/admin/data` | Login | Data toko untuk panel admin |
| POST | `/api/admin/data` | Login + CSRF | Simpan seluruh data (transaksional) |
| POST | `/api/admin/upload` | Login + CSRF | Upload gambar ke `storage/app/public/uploads/` |

Gambar disajikan dari `/storage/uploads/...`.

Contoh bentuk data `GET /api/public/data`:

```json
{
  "ok": true,
  "data": {
    "config": { "brandName": "Sjim", "waNumber": "62812..." },
    "products": [{ "id": "produk-...", "name": "MLBB PELAJAR", "price": 520000, "discountPrice": 450000 }],
    "categories": [], "banners": [], "groups": [], "rentals": [], "japosts": []
  }
}
```

## Impor data dari database percobaan lama

Jika ada database lama dengan skema percobaan sebelumnya (`sjim_admin`):

```bash
php database/scripts/import_legacy_sjim.php
# opsional: LEGACY_DB_DATABASE=nama_db_lama
```

## Menjalankan test

Test memakai database MySQL terpisah agar data development aman:

1. Buat database `sjim_laravel_testing`.
2. Jalankan:

```bash
php artisan test
```

Konfigurasi koneksi test ada di `phpunit.xml`.

## Catatan

- Data lama tetap tersimpan di database `sjim_admin` (tidak dihapus).
- File statis versi lama diarsipkan di `legacy-static/`.
- Laravel 10 sudah masuk masa perawatan minimal; pertimbangkan upgrade ke versi terbaru saat siap.
