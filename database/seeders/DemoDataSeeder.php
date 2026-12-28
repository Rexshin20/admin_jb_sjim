<?php

namespace Database\Seeders;

use App\Models\Banner;
use App\Models\Category;
use App\Models\Group;
use App\Models\Japost;
use App\Models\Product;
use App\Models\Rental;
use App\Models\Setting;
use Illuminate\Database\Seeder;

/**
 * Data demo toko Sjim — jalankan:  php artisan db:seed --class=DemoDataSeeder
 * Produk terjual diberi tanggal tersebar agar grafik penghasilan 30 hari terlihat.
 */
class DemoDataSeeder extends Seeder
{
    public function run(): void
    {
        $this->seedSettings();
        $this->seedCategories();
        $this->seedBanners();
        $this->seedGroups();
        $this->seedProducts();
        $this->seedRentals();
        $this->seedJaposts();
    }

    private function seedSettings(): void
    {
        $values = [
            'brandName' => 'Sjim',
            'domain' => 'SJIM.WEB.ID',
            'waNumber' => '6281234567890',
            'japostWaNumber' => '6281234567890',
            'csNumber' => '6281234567890',
            'groupTitle' => 'Gabung Grup Sjim',
            'groupDesc' => 'Grup JB, grup stock, sosmed & saluran WhatsApp — semua ada di satu halaman.',
        ];
        foreach ($values as $key => $value) {
            Setting::query()->updateOrCreate(['key' => $key], ['value' => $value]);
        }
    }

    private function seedCategories(): void
    {
        $categories = [
            ['category-free-fire', 'Free Fire', 'free-fire'],
            ['category-mobile-legends', 'Mobile Legends', 'mobile-legends'],
            ['category-roblox', 'ROBLOX', 'roblox'],
            ['category-pubg-mobile', 'PUBG Mobile', 'pubg-mobile'],
            ['category-genshin-impact', 'Genshin Impact', 'genshin-impact'],
        ];
        foreach ($categories as $i => [$id, $label, $slug]) {
            Category::query()->updateOrCreate(['public_id' => $id], [
                'label' => $label,
                'slug' => $slug,
                'image' => "https://picsum.photos/seed/{$slug}cat/512/512",
                'sort_order' => $i,
            ]);
        }
    }

    private function seedBanners(): void
    {
        foreach (range(1, 3) as $i) {
            Banner::query()->updateOrCreate(['public_id' => "banner-demo-{$i}"], [
                'image' => "https://picsum.photos/seed/sjimbanner{$i}/1200/400",
                'alt' => "Promo Sjim {$i}",
                'sort_order' => $i - 1,
            ]);
        }
    }

    private function seedGroups(): void
    {
        $groups = [
            ['grup-demo-1', 'GRUP TERBUKA 1', 'https://wa.me/6281234567890', false],
            ['grup-demo-2', 'GRUP TRANSAKSI REAL', 'https://wa.me/6281234567890', false],
            ['grup-demo-3', 'SALURAN JAPOST ALLGAME', 'https://t.me/sjimstore', false],
            ['grup-demo-4', 'TIKTOK SJIM', 'https://www.tiktok.com/@sjim.id', false],
            ['grup-demo-5', 'STOK MLBB', '#/stock-akun', true],
            ['grup-demo-6', 'DISCORD KOMUNITAS', 'https://discord.gg/sjim', false],
        ];
        foreach ($groups as $i => [$id, $name, $url, $internal]) {
            Group::query()->updateOrCreate(['public_id' => $id], [
                'name' => $name,
                'url' => $url,
                'internal' => $internal,
                'image' => "https://picsum.photos/seed/sjimgroup{$i}/256/256",
                'sort_order' => $i,
            ]);
        }
    }

    private function seedProducts(): void
    {
        // [id, nama, game, harga, diskon, rating, badge, specs, sold, hariLaluTerjual|null]
        $items = [
            ['produk-demo-mlbb-sultan', 'MLBB Sultan Full Epic', 'Mobile Legends', 850000, 675000, 5, 'BEST SELLER', ['Skin Epic + Starlight lengkap', 'Emblem max semua role', 'Login Moonton, bisa ganti email']],
            ['produk-demo-mlbb-polos', 'MLBB Polos Safe', 'Mobile Legends', 35000, 0, 4, '', ['Polosan baru buat', 'Nama kosong, siap rename', 'Garansi 3 hari']],
            ['produk-demo-mlbb-collector', 'MLBB Collector Neobeast', 'Mobile Legends', 1250000, 990000, 5, 'LIMITED', ['Skin Collector Neobeast + Zodiac', 'Winrate mythical glory', 'Bind Moonton full']],
            ['produk-demo-mlbb-epicshop', 'MLBB Epic Shop Murah', 'Mobile Legends', 480000, 0, 5, 'MYTHIC', ['Skin Epic shop + elite', 'Diamond sisa 200+', 'Aman dari recover']],
            ['produk-demo-mlbb-legend', 'MLBB Legend Saber', 'Mobile Legends', 1100000, 950000, 5, '', ['Skin Legend Saber permanen', 'Magic crystal sisa 1', 'Rank mythic 800 pts']],
            ['produk-demo-mlbb-mythicglory', 'MLBB Mythic Glory 800+', 'Mobile Legends', 1500000, 1200000, 5, 'HOT', ['800+ poin musim ini', 'Winrate 62%', 'Skin semua role lengkap']],
            ['produk-demo-mlbb-old', 'MLBB Akun Old 2017', 'Mobile Legends', 300000, 0, 4, '', ['Akun lawas season 1', 'Skin lama terbatas', 'Cocok buat kolektor']],
            ['produk-b2f9c886-a64c-420a-ad19-4bab6cc8f325', 'MLBB PELAJAR', 'Mobile Legends', 520000, 450000, 5, 'PELAJAR', ['ALL STOK NO GARANSI', 'TAPI SUDAH DIAMANKAN ADMIN']],

            ['produk-demo-ff-vault', 'FF Sultan Vault 2000+', 'Free Fire', 650000, 520000, 5, 'HOT', ['Vault 2000+ item', 'SG ungu + bundle langka', 'Login FB + VK']],
            ['produk-demo-ff-polos', 'FF Polos Murah', 'Free Fire', 25000, 0, 4, '', ['Polosan level 30+', 'Siap ganti nama', 'Garansi 3 hari']],
            ['produk-demo-ff-epep', 'FF Epep Sultan', 'Free Fire', 425000, 340000, 5, 'BEST SELLER', ['Full bundle incu utama', 'Emote langka lengkap', 'HP 4, KD ranked 6+']],
            ['produk-demo-ff-old', 'FF Akun Old Season 3', 'Free Fire', 299000, 0, 4, 'LIMITED', ['Bundle season lama', 'Backpack langka', 'Sudah 2FA aktif']],
            ['produk-demo-ff-booyah', 'FF Booyah Pack', 'Free Fire', 150000, 0, 4, '', ['Akun mid spec rapi', 'Weapon skin SG + MP40', 'Cocok buat push rank']],

            ['produk-demo-robux-buddha', 'Roblox Blox Fruits Buddha', 'ROBLOX', 210000, 168000, 5, 'HOT', ['Buah Buddha permanen', 'Lvl 2400 + Godhuman', 'Bounty 5jt+']],
            ['produk-demo-robux-murim', 'Roblox Murder Mystery 2', 'ROBLOX', 90000, 0, 4, '', ['Godly knife + gun', '200+ item inventori', 'Akun 2019']],
            ['produk-demo-robux-gamepass', 'Roblox Gamepass Pack', 'ROBLOX', 65000, 0, 4, '', ['Gamepass Robux sisa 500', 'Avatar lumayan', 'Email bisa diganti']],

            ['produk-demo-pubg-glacier', 'PUBG M416 Glacier', 'PUBG Mobile', 980000, 799000, 5, 'LIMITED', ['M416 Glacier + AKM emas', 'X-Suit frame', 'Conqueror musim lalu']],
            ['produk-demo-pubg-conqueror', 'PUBG Conqueror Push', 'PUBG Mobile', 350000, 0, 5, '', ['Siap push conqueror', 'KD 4.5 lifetime', 'ID lama 2018']],
            ['produk-demo-pubg-xsuit', 'PUBG X-Suit Pharaoh', 'PUBG Mobile', 2300000, 1800000, 5, 'MYTHIC', ['X-Suit Pharaoh level 4', 'Koleksi senjata 30+', 'Bind FB + email']],

            ['produk-demo-genshin-hutao', 'Genshin Hutao C1', 'Genshin Impact', 550000, 440000, 5, 'BEST SELLER', ['Hutao C1 + Staff of Homa', 'AR 60, spiral full star', '12 karakter bintang 5']],
            ['produk-demo-genshin-f2p', 'Genshin F2P AR58', 'Genshin Impact', 120000, 0, 4, '', ['Akun F2P rapi', 'Explorasi 90%+', 'Bisa ganti email PSN']],
            ['produk-demo-genshin-raiden', 'Genshin Raiden C2', 'Genshin Impact', 860000, 0, 5, 'LIMITED', ['Raiden C2 + signature', 'Tim hypercarry siap', 'AR 60 endgame']],
            ['produk-demo-genshin-nahida', 'Genshin Nahida C0', 'Genshin Impact', 390000, 320000, 4, '', ['Nahida + Nilou', 'Build dendro jadi', 'Blessing baru habis']],
        ];

        $soldPlan = [
            'produk-demo-mlbb-mythicglory' => 0,
            'produk-demo-ff-vault' => 1,
            'produk-demo-robux-buddha' => 2,
            'produk-demo-mlbb-epicshop' => 4,
            'produk-demo-pubg-xsuit' => 6,
            'produk-demo-genshin-raiden' => 9,
            'produk-demo-mlbb-legend' => 13,
            'produk-demo-ff-booyah' => 18,
            'produk-demo-robux-gamepass' => 24,
            'produk-demo-genshin-nahida' => 29,
            'produk-demo-mlbb-old' => 45,
        ];

        foreach ($items as $i => [$id, $name, $game, $price, $discount, $rating, $badge, $specs]) {
            $seed = 'sjim'.($i + 1);
            $soldDays = $soldPlan[$id] ?? null;
            $images = [
                "https://picsum.photos/seed/{$seed}a/600/750",
                "https://picsum.photos/seed/{$seed}b/600/750",
                "https://picsum.photos/seed/{$seed}c/600/750",
            ];

            Product::query()->updateOrCreate(['public_id' => $id], [
                'name' => $name,
                'game' => $game,
                'badge' => $badge,
                'price' => $price,
                'discount_price' => $discount,
                'rating' => $rating,
                'sold' => $soldDays !== null,
                'sold_at' => $soldDays !== null
                    ? now()->subDays($soldDays)->setTime(10 + ($i % 9), 15)
                    : null,
                'specs' => $specs,
                'image' => $images[0],
                'images' => $images,
                'sort_order' => $i,
            ]);
        }
    }

    private function seedRentals(): void
    {
        $items = [
            ['rental-demo-1', 'Rental MLBB Sultan', 'Mobile Legends', 50000, false],
            ['rental-demo-2', 'Rental FF Sultan', 'Free Fire', 35000, true],
            ['rental-demo-3', 'Rental Roblox Buddha', 'ROBLOX', 25000, false],
            ['rental-demo-4', 'Rental Genshin Endgame', 'Genshin Impact', 75000, true],
        ];
        foreach ($items as $i => [$id, $name, $game, $price, $booking]) {
            Rental::query()->updateOrCreate(['public_id' => $id], [
                'name' => $name,
                'game' => $game,
                'price' => $price,
                'booking' => $booking,
                'status' => $booking ? 'booking' : null,
                'image' => "https://picsum.photos/seed/sjimrental{$i}/600/750",
                'sort_order' => $i,
            ]);
        }
    }

    private function seedJaposts(): void
    {
        $items = [
            ['japost-demo-1', 'Japost MLBB Collector', 'Mobile Legends', 2750000],
            ['japost-demo-2', 'Japost FF Sultan Vault', 'Free Fire', 1800000],
            ['japost-demo-3', 'Japost PUBG X-Suit', 'PUBG Mobile', null],
            ['japost-demo-4', 'Japost Roblox Akun Lama', 'ROBLOX', null],
        ];
        foreach ($items as $i => [$id, $name, $game, $price]) {
            Japost::query()->updateOrCreate(['public_id' => $id], [
                'name' => $name,
                'game' => $game,
                'price' => $price,
                'price_label' => $price === null ? 'Hubungi admin' : null,
                'image' => "https://picsum.photos/seed/sjimjapost{$i}/600/750",
                'sort_order' => $i,
            ]);
        }
    }
}
