<?php

namespace Tests\Feature;

use App\Models\Product;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AdminDashboardTest extends TestCase
{
    use RefreshDatabase;

    public function test_dashboard_renders_store_statistics(): void
    {
        $user = User::factory()->create();

        Product::query()->create([
            'public_id' => 'produk-1',
            'name' => 'MLBB PELAJAR',
            'game' => 'Mobile Legends',
            'price' => 520000,
            'discount_price' => 450000,
            'rating' => 5,
            'sold' => false,
            'specs' => ['A'],
            'images' => [],
            'image' => '',
        ]);
        Product::query()->create([
            'public_id' => 'produk-2',
            'name' => 'FF SULTAN',
            'game' => 'Free Fire',
            'price' => 100000,
            'discount_price' => 0,
            'rating' => 5,
            'sold' => true,
            'specs' => [],
            'images' => [],
            'image' => '',
        ]);

        $this->actingAs($user)
            ->get('/admin')
            ->assertOk()
            ->assertSee('Kalkulasi')
            ->assertSee('Penghasilan 30 Hari')
            ->assertSee('Potensi pendapatan')
            ->assertSee('Rata-rata diskon')
            ->assertSee('MLBB PELAJAR')
            ->assertSee('Rp450.000')
            ->assertSee('1 tersedia · 1 terjual');
    }

    public function test_dashboard_shows_empty_state_without_products(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user)
            ->get('/admin')
            ->assertOk()
            ->assertSee('Belum ada produk');
    }
}
