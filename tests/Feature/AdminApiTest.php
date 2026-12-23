<?php

namespace Tests\Feature;

use App\Models\Product;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AdminApiTest extends TestCase
{
    use RefreshDatabase;

    private function payload(): array
    {
        return [
            'config' => [
                'brandName' => 'Sjim',
                'domain' => 'SJIM.WEB.ID',
                'waNumber' => '6281234567890',
                'japostWaNumber' => '',
                'csNumber' => '',
                'perPage' => 20,
                'stockPerPageHome' => 20,
                'searchPerPage' => 12,
                'homeStockCount' => 20,
                'groupTitle' => 'Gabung Grup Sjim',
                'groupDesc' => '',
            ],
            'products' => [[
                'id' => 'produk-1',
                'name' => 'MLBB PELAJAR',
                'game' => 'Mobile Legends',
                'price' => 520000,
                'discountPrice' => 450000,
                'rating' => 5,
                'badge' => 'PELAJAR',
                'specs' => ['ALL STOK NO GARANSI', 'TAPI SUDAH DIAMANKAN ADMIN'],
                'sold' => false,
                'image' => 'uploads/products/a.webp',
                'images' => ['uploads/products/a.webp'],
            ]],
            'categories' => [
                ['id' => 'category-mlbb', 'label' => 'Mobile Legends', 'slug' => 'mobile-legends', 'image' => ''],
            ],
            'banners' => [
                ['id' => 'banner-1', 'image' => 'uploads/banners/b.webp', 'alt' => 'Promo'],
            ],
            'groups' => [
                ['id' => 'grup-1', 'name' => 'Grup WA', 'url' => 'https://wa.me/6281234567890', 'internal' => false, 'image' => ''],
            ],
            'rentals' => [
                ['id' => 'rental-1', 'name' => 'Rental MLBB', 'game' => 'Mobile Legends', 'price' => 50000, 'booking' => true, 'image' => ''],
            ],
            'japosts' => [
                ['id' => 'japost-1', 'name' => 'Akun Collector', 'game' => 'Mobile Legends', 'priceLabel' => 'Hubungi admin', 'image' => ''],
            ],
        ];
    }

    public function test_guest_cannot_access_admin_api(): void
    {
        $this->getJson('/api/admin/data')->assertUnauthorized();
        $this->postJson('/api/admin/data', ['data' => $this->payload()])->assertUnauthorized();
    }

    public function test_admin_can_read_data(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user)
            ->getJson('/api/admin/data')
            ->assertOk()
            ->assertJsonPath('ok', true)
            ->assertJsonStructure([
                'data' => ['config', 'products', 'categories', 'banners', 'groups', 'rentals', 'japosts'],
            ]);
    }

    public function test_admin_can_save_data(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user)
            ->postJson('/api/admin/data', ['data' => $this->payload()])
            ->assertOk()
            ->assertJsonPath('ok', true)
            ->assertJsonPath('data.products.0.id', 'produk-1')
            ->assertJsonPath('data.products.0.discountPrice', 450000)
            ->assertJsonPath('data.rentals.0.status', 'booking')
            ->assertJsonPath('data.japosts.0.priceLabel', 'Hubungi admin');

        $this->assertDatabaseHas('products', ['public_id' => 'produk-1', 'name' => 'MLBB PELAJAR']);
        $this->assertDatabaseHas('categories', ['public_id' => 'category-mlbb']);
        $this->assertDatabaseHas('banners', ['public_id' => 'banner-1']);
        $this->assertDatabaseHas('groups', ['public_id' => 'grup-1']);
        $this->assertDatabaseHas('rentals', ['public_id' => 'rental-1', 'booking' => true]);
        $this->assertDatabaseHas('japosts', ['public_id' => 'japost-1']);
        $this->assertDatabaseHas('settings', ['key' => 'brandName', 'value' => 'Sjim']);
    }

    public function test_saving_replaces_removed_items(): void
    {
        $user = User::factory()->create();
        $payload = $this->payload();

        $this->actingAs($user)->postJson('/api/admin/data', ['data' => $payload])->assertOk();

        $payload['products'] = [];
        $this->actingAs($user)->postJson('/api/admin/data', ['data' => $payload])->assertOk();

        $this->assertDatabaseCount('products', 0);
    }

    public function test_save_validates_payload_shape(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user)
            ->postJson('/api/admin/data', ['data' => ['config' => []]])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['data.products', 'data.categories', 'data.banners', 'data.groups', 'data.rentals', 'data.japosts']);
    }

    public function test_marking_product_sold_records_sale_date(): void
    {
        $user = User::factory()->create();
        $payload = $this->payload();
        $payload['products'][0]['sold'] = true;

        $this->actingAs($user)->postJson('/api/admin/data', ['data' => $payload])->assertOk();
        $this->assertNotNull(Product::query()->first()->sold_at);

        $payload['products'][0]['sold'] = false;
        $this->actingAs($user)->postJson('/api/admin/data', ['data' => $payload])->assertOk();
        $this->assertNull(Product::query()->first()->sold_at);
    }

    public function test_public_api_is_accessible_without_login(): void
    {
        $user = User::factory()->create();
        $this->actingAs($user)->postJson('/api/admin/data', ['data' => $this->payload()])->assertOk();

        auth()->logout();

        $this->getJson('/api/public/data')
            ->assertOk()
            ->assertJsonPath('ok', true)
            ->assertJsonPath('data.products.0.name', 'MLBB PELAJAR')
            ->assertJsonPath('data.config.brandName', 'Sjim');
    }
}
