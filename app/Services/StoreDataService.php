<?php

namespace App\Services;

use App\Models\Banner;
use App\Models\Category;
use App\Models\Group;
use App\Models\Japost;
use App\Models\Product;
use App\Models\Rental;
use App\Models\Setting;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

/**
 * Menjembatani bentuk data admin panel (config, products, banners, categories,
 * groups, rentals, japosts) dengan tabel-tabel MySQL.
 */
class StoreDataService
{
    /**
     * Ambil seluruh data toko dalam bentuk JSON yang dipakai admin panel & API publik.
     */
    public function data(): array
    {
        return [
            'config' => $this->config(),
            'products' => Product::query()->with('category')->orderBy('sort_order')->orderBy('id')->get()
                ->values()
                ->map(fn (Product $p, int $i) => [
                    'idx' => $i + 1,
                    'id' => $p->public_id,
                    'name' => $p->name,
                    'categoryId' => (string) ($p->category?->public_id ?? ''),
                    'game' => (string) ($p->category?->label ?? $p->game),
                    'price' => (int) $p->price,
                    'discountPrice' => (int) $p->discount_price,
                    'rating' => (int) $p->rating,
                    'badge' => (string) $p->badge,
                    'specs' => $p->specs ?? [],
                    'sold' => (bool) $p->sold,
                    'image' => (string) $p->image,
                    'images' => $p->images ?? [],
                ])->all(),
            'categories' => Category::query()->orderBy('sort_order')->orderBy('id')->get()
                ->map(fn (Category $c) => [
                    'id' => $c->public_id,
                    'label' => $c->label,
                    'slug' => $c->slug,
                    'image' => (string) $c->image,
                ])->values()->all(),
            'banners' => Banner::query()->orderBy('sort_order')->orderBy('id')->get()
                ->map(fn (Banner $b) => [
                    'id' => $b->public_id,
                    'image' => (string) $b->image,
                    'alt' => (string) $b->alt,
                ])->values()->all(),
            'groups' => Group::query()->orderBy('sort_order')->orderBy('id')->get()
                ->map(fn (Group $g) => [
                    'id' => $g->public_id,
                    'name' => $g->name,
                    'url' => $g->url,
                    'internal' => (bool) $g->internal,
                    'image' => (string) $g->image,
                ])->values()->all(),
            'rentals' => Rental::query()->orderBy('sort_order')->orderBy('id')->get()
                ->map(function (Rental $r) {
                    $row = [
                        'id' => $r->public_id,
                        'name' => $r->name,
                        'game' => (string) $r->game,
                        'price' => (int) $r->price,
                        'booking' => (bool) $r->booking,
                        'image' => (string) $r->image,
                    ];
                    if ($r->booking) {
                        $row['status'] = $r->status ?: 'booking';
                    }

                    return $row;
                })->values()->all(),
            'japosts' => Japost::query()->orderBy('sort_order')->orderBy('id')->get()
                ->map(function (Japost $j) {
                    $row = [
                        'id' => $j->public_id,
                        'name' => $j->name,
                        'game' => (string) $j->game,
                        'image' => (string) $j->image,
                    ];
                    if ($j->price !== null) {
                        $row['price'] = (int) $j->price;
                    } else {
                        $row['priceLabel'] = $j->price_label ?: 'Hubungi admin';
                    }

                    return $row;
                })->values()->all(),
        ];
    }

    /**
     * Ganti seluruh isi database dengan data dari admin panel (satu transaksi).
     */
    public function sync(array $data): array
    {
        DB::transaction(function () use ($data) {
            $this->saveConfig((array) ($data['config'] ?? []));

            // Sync master kategori dulu supaya produk bisa langsung mengacu ke category_id.
            $this->syncCollection(Category::class, $data['categories'] ?? [], function (array $item) {
                $label = $this->str($item['label'] ?? '') ?: 'Game';

                return [
                    'label' => $label,
                    'slug' => $this->str($item['slug'] ?? '') ?: Str::slug($label),
                    'image' => $this->str($item['image'] ?? ''),
                ];
            });

            $categories = Category::query()->get(['id', 'public_id', 'label', 'slug']);
            $catByPublicId = [];
            $catByKey = [];
            foreach ($categories as $cat) {
                $catByPublicId[$cat->public_id] = $cat;
                $catByKey[strtolower(trim($cat->label))] = $cat;
                $catByKey[strtolower(trim($cat->slug))] = $cat;
            }

            $this->syncCollection(Product::class, $data['products'] ?? [], function (array $item) use ($catByPublicId, $catByKey) {
                $specs = $this->cleanStringList($item['specs'] ?? []);
                $images = $this->cleanStringList($item['images'] ?? []);

                $catPublicId = $this->str($item['categoryId'] ?? '');
                $gameText = $this->str($item['game'] ?? '');
                $cat = ($catPublicId !== '' && isset($catByPublicId[$catPublicId]))
                    ? $catByPublicId[$catPublicId]
                    : ($catByKey[strtolower($gameText)] ?? null);

                return [
                    'category_id' => $cat?->id,
                    'name' => $this->str($item['name'] ?? '') ?: 'Akun Game',
                    'game' => $cat ? $cat->label : $gameText,
                    'badge' => $this->str($item['badge'] ?? ''),
                    'price' => max(0, (int) ($item['price'] ?? 0)),
                    'discount_price' => max(0, (int) ($item['discountPrice'] ?? 0)),
                    'rating' => min(5, max(1, (int) ($item['rating'] ?? 5))),
                    'sold' => (bool) ($item['sold'] ?? false),
                    'specs' => $specs,
                    'image' => $this->str($item['image'] ?? ''),
                    'images' => array_values(array_unique($images)),
                ];
            });

            // Catat tanggal terjual saat status berubah (dipakai untuk laporan penghasilan).
            Product::query()->where('sold', true)->whereNull('sold_at')->update(['sold_at' => now()]);
            Product::query()->where('sold', false)->whereNotNull('sold_at')->update(['sold_at' => null]);

            $this->syncCollection(Banner::class, $data['banners'] ?? [], function (array $item, int $order) {
                return [
                    'image' => $this->str($item['image'] ?? ''),
                    'alt' => $this->str($item['alt'] ?? '') ?: ('Banner '.($order + 1)),
                ];
            });

            $this->syncCollection(Group::class, $data['groups'] ?? [], function (array $item) {
                $url = $this->str($item['url'] ?? '') ?: '#/grup';

                return [
                    'name' => $this->str($item['name'] ?? '') ?: 'Grup',
                    'url' => $url,
                    'internal' => (bool) ($item['internal'] ?? false) || str_starts_with($url, '#'),
                    'image' => $this->str($item['image'] ?? ''),
                ];
            });

            $this->syncCollection(Rental::class, $data['rentals'] ?? [], function (array $item) {
                $booking = (bool) ($item['booking'] ?? false);

                return [
                    'name' => $this->str($item['name'] ?? '') ?: 'Rental Akun',
                    'game' => $this->str($item['game'] ?? ''),
                    'price' => max(0, (int) ($item['price'] ?? 0)),
                    'booking' => $booking,
                    'status' => $booking ? ($this->str($item['status'] ?? '') ?: 'booking') : null,
                    'image' => $this->str($item['image'] ?? ''),
                ];
            });

            $this->syncCollection(Japost::class, $data['japosts'] ?? [], function (array $item) {
                $price = (int) ($item['price'] ?? 0);

                return [
                    'name' => $this->str($item['name'] ?? '') ?: 'Japost',
                    'game' => $this->str($item['game'] ?? ''),
                    'price' => $price > 0 ? $price : null,
                    'price_label' => $price > 0 ? null : ($this->str($item['priceLabel'] ?? '') ?: 'Hubungi admin'),
                    'image' => $this->str($item['image'] ?? ''),
                ];
            });
        });

        return $this->data();
    }

    public function config(): array
    {
        $rows = Setting::query()->pluck('value', 'key');
        $config = Setting::DEFAULTS;

        foreach ($config as $key => $default) {
            if (! $rows->has($key)) {
                continue;
            }
            $raw = $rows[$key];
            $config[$key] = in_array($key, Setting::NUMERIC_KEYS, true) ? (int) $raw : (string) $raw;
        }

        return $config;
    }

    private function saveConfig(array $config): void
    {
        foreach (array_keys(Setting::DEFAULTS) as $key) {
            if (! array_key_exists($key, $config)) {
                continue;
            }
            $value = $config[$key];
            if (is_bool($value)) {
                $value = $value ? '1' : '0';
            } elseif (is_array($value) || is_object($value)) {
                $value = json_encode($value);
            } elseif ($value === null) {
                $value = '';
            } else {
                $value = (string) $value;
            }

            Setting::query()->updateOrCreate(['key' => $key], ['value' => $value]);
        }
    }

    /**
     * Upsert baris berdasarkan public_id dan hapus yang sudah tidak ada di payload.
     */
    private function syncCollection(string $modelClass, array $items, callable $attributes): void
    {
        $seen = [];

        foreach (array_values($items) as $order => $item) {
            if (! is_array($item)) {
                continue;
            }
            $publicId = $this->str($item['id'] ?? '');
            if ($publicId === '' || in_array($publicId, $seen, true)) {
                continue;
            }
            $seen[] = $publicId;

            $values = $attributes($item, $order);
            $values['sort_order'] = $order;

            $modelClass::query()->updateOrCreate(['public_id' => $publicId], $values);
        }

        $modelClass::query()->whereNotIn('public_id', $seen)->delete();
    }

    private function str(mixed $value): string
    {
        return is_scalar($value) ? trim((string) $value) : '';
    }

    private function cleanStringList(mixed $value): array
    {
        if (! is_array($value)) {
            return [];
        }

        return array_values(array_filter(
            array_map(fn ($v) => is_scalar($v) ? trim((string) $v) : '', $value),
            fn (string $v) => $v !== ''
        ));
    }
}
