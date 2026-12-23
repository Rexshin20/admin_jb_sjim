<?php

/**
 * Salin data dari database admin Sjim lama (skema percobaan sebelumnya)
 * ke database aplikasi Laravel ini.
 *
 * Jalankan dari root project:  php database/scripts/import_legacy_sjim.php
 * Koneksi lama bisa diubah lewat environment LEGACY_DB_*.
 */

require __DIR__.'/../../vendor/autoload.php';

$app = require __DIR__.'/../../bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();

$legacyDsn = sprintf(
    'mysql:host=%s;port=%s;dbname=%s;charset=utf8mb4',
    getenv('LEGACY_DB_HOST') ?: '127.0.0.1',
    getenv('LEGACY_DB_PORT') ?: '3306',
    getenv('LEGACY_DB_DATABASE') ?: 'sjim_admin'
);

$legacy = new PDO($legacyDsn, getenv('LEGACY_DB_USERNAME') ?: 'root', getenv('LEGACY_DB_PASSWORD') ?: '', [
    PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
]);

$rows = fn (string $table) => $legacy->query("SELECT * FROM `{$table}`")->fetchAll();

$categories = $rows('categories');
$categoryName = [];
foreach ($categories as $c) {
    $categoryName[(int) $c['id']] = $c['name'];
}

$data = [
    'config' => [],
    'categories' => [],
    'banners' => [],
    'products' => [],
    'groups' => [],
    'rentals' => [],
    'japosts' => [],
];

foreach ($rows('settings') as $s) {
    $data['config'][$s['key']] = $s['value'];
}

foreach ($categories as $c) {
    $data['categories'][] = [
        'id' => 'category-'.$c['slug'],
        'label' => $c['name'],
        'slug' => $c['slug'],
        'image' => (string) $c['image'],
    ];
}

foreach ($rows('banners') as $b) {
    if (! (int) $b['active']) {
        continue;
    }
    $data['banners'][] = [
        'id' => 'banner-'.$b['id'],
        'image' => (string) $b['image'],
        'alt' => (string) ($b['alt'] ?? ''),
    ];
}

foreach ($rows('products') as $p) {
    if (! (int) $p['active']) {
        continue;
    }
    $images = json_decode((string) $p['images'], true);
    $specs = json_decode((string) $p['specs'], true);
    if (! is_array($specs)) {
        $specs = array_filter(array_map('trim', explode("\n", (string) $p['specs'])));
    }
    $data['products'][] = [
        'id' => $p['sku'] ?: 'produk-'.$p['id'],
        'name' => $p['name'],
        'game' => $categoryName[(int) $p['category_id']] ?? '',
        'price' => (int) $p['price'],
        'discountPrice' => $p['discount_price'] !== null ? (int) $p['discount_price'] : (int) $p['price'],
        'rating' => (int) $p['rating'] ?: 5,
        'badge' => (string) ($p['badge'] ?? ''),
        'specs' => array_values(is_array($specs) ? $specs : []),
        'sold' => (bool) $p['sold'],
        'image' => (string) ($p['image'] ?? ''),
        'images' => array_values(is_array($images) ? $images : []),
    ];
}

foreach ($rows('rentals') as $r) {
    if (! (int) $r['active']) {
        continue;
    }
    $data['rentals'][] = [
        'id' => 'rental-'.$r['id'],
        'name' => $r['name'],
        'game' => $categoryName[(int) $r['category_id']] ?? '',
        'price' => (int) $r['price'],
        'booking' => (bool) $r['booking'],
        'image' => (string) ($r['image'] ?? ''),
    ];
}

foreach ($rows('japosts') as $j) {
    if (! (int) $j['active']) {
        continue;
    }
    $digits = preg_replace('/\D/', '', (string) $j['price']);
    $item = [
        'id' => 'japost-'.$j['id'],
        'name' => $j['name'],
        'game' => $categoryName[(int) $j['category_id']] ?? '',
        'image' => (string) ($j['image'] ?? ''),
    ];
    if ($digits !== '') {
        $item['price'] = (int) $digits;
    } else {
        $item['priceLabel'] = trim((string) $j['price']) ?: 'Hubungi admin';
    }
    $data['japosts'][] = $item;
}

foreach ($rows('group_items') as $g) {
    if (! (int) $g['active']) {
        continue;
    }
    $data['groups'][] = [
        'id' => 'grup-'.$g['id'],
        'name' => $g['name'],
        'url' => (string) ($g['url'] ?? '#/grup'),
        'internal' => (bool) $g['internal'],
        'image' => (string) ($g['image'] ?? ''),
    ];
}

$saved = $app->make(App\Services\StoreDataService::class)->sync($data);

echo 'Import selesai ke database '.config('database.connections.mysql.database').PHP_EOL;
foreach (['products', 'categories', 'banners', 'groups', 'rentals', 'japosts'] as $key) {
    echo '- '.$key.': '.count($saved[$key]).PHP_EOL;
}
echo '- config: '.count($saved['config']).' key'.PHP_EOL;
