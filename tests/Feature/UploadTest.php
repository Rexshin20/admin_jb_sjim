<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class UploadTest extends TestCase
{
    use RefreshDatabase;

    private const PNG_1PX = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';

    public function test_guest_cannot_upload(): void
    {
        $this->postJson('/api/admin/upload', ['files' => []])->assertUnauthorized();
    }

    public function test_admin_can_upload_image(): void
    {
        Storage::fake('public');
        $user = User::factory()->create();

        $this->actingAs($user)
            ->postJson('/api/admin/upload', [
                'files' => [[
                    'path' => 'uploads/products/produk-test.png',
                    'base64' => self::PNG_1PX,
                ]],
            ])
            ->assertOk()
            ->assertJsonPath('written.0', 'uploads/products/produk-test.png');

        Storage::disk('public')->assertExists('uploads/products/produk-test.png');
    }

    public function test_upload_rejects_path_traversal(): void
    {
        Storage::fake('public');
        $user = User::factory()->create();

        $this->actingAs($user)
            ->postJson('/api/admin/upload', [
                'files' => [[
                    'path' => 'uploads/../.env',
                    'base64' => self::PNG_1PX,
                ]],
            ])
            ->assertUnprocessable();
    }

    public function test_upload_rejects_non_image_payload(): void
    {
        Storage::fake('public');
        $user = User::factory()->create();

        $this->actingAs($user)
            ->postJson('/api/admin/upload', [
                'files' => [[
                    'path' => 'uploads/products/bukan-gambar.png',
                    'base64' => base64_encode('halo ini bukan gambar'),
                ]],
            ])
            ->assertUnprocessable();
    }
}
