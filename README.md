# Sjim Admin — Laravel 10 + MySQL

Admin panel toko Sjim. Semula berupa halaman statis (`index.html` + `admin.js` + `admin.css` dengan data di `js/data.js`), sekarang menjadi aplikasi **Laravel 10**, **PHP 8.1**, dan **MySQL** dengan tampilan admin bergaya **TailAdmin**.

## Stack

| Bagian | Teknologi |
| --- | --- |
| Framework | Laravel 10 |
| PHP | 8.1 |
| Database | MySQL 8 |
| Tampilan | Blade + Tailwind CSS v4 + Alpine.js (TailAdmin) |
| Editor data | Vanilla JS (`public/assets/admin/`) |
| Auth | Session login Laravel (`users` table) |

## Struktur penting

```
app/
  Http/Controllers/
    AuthController.php            # masuk / keluar
    AdminController.php           # dashboard & editor admin
  Models/                         # Product, Category, Banner, Group, Rental, Japost, Setting, User
  Services/StoreDataService.php   # jembatan antara editor admin dan tabel MySQL
database/
  migrations/                     # skema tabel toko
  seeders/                        # akun admin default + pengaturan awal
  scripts/import_legacy_sjim.php   # impor data dari database percobaan lama
resources/
  css/app.css                     # tema Tailwind (TailAdmin)
  js/app.js                       # Alpine + grafik ApexCharts
  views/
    layouts/tailadmin.blade.php    # layout admin
    auth/login.blade.php          # halaman login
    admin/dashboard.blade.php     # beranda (statistik & grafik)
    admin/index.blade.php         # editor data
public/assets/admin/              # admin.css & admin.js editor
legacy-static/                    # file statis versi lama (arsip)
routes/web.php
```

## Setup

Prasyarat: PHP 8.1+, Composer, Node.js, MySQL (mis. bawaan Laragon).

```bash
# 1. Install dependency
composer install
npm install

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

# 6. Build tampilan lalu jalankan
npm run build
php artisan serve
```

Buka `http://localhost:8000`.

- `/admin` — beranda admin (statistik, grafik, produk terbaru)
- `/admin/manage` — editor data (produk, banner, kategori, grup, rental, japost, pengaturan)

**Akun admin default**

- Email: `admin@sjim.local`
- Kata sandi: `sjim2026`

Ganti kata sandi:

```bash
# ubah ADMIN_PASSWORD di .env, lalu:
php artisan db:seed --class=AdminUserSeeder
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
- Setelah mengubah tampilan Blade, jalankan `npm run build` agar CSS diperbarui.
- Laravel 10 sudah masuk masa perawatan minimal; pertimbangkan upgrade ke versi terbaru saat siap.
