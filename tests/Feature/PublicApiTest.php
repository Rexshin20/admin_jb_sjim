<?php

namespace Tests\Feature;

use Tests\TestCase;

class PublicApiTest extends TestCase
{
    public function test_health_endpoint_reports_app_identity(): void
    {
        $this->getJson('/api/health')
            ->assertOk()
            ->assertJsonPath('ok', true)
            ->assertJsonPath('app', 'sjim-admin')
            ->assertJsonPath('framework', 'Laravel');
    }
}
