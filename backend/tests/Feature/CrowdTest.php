<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;
use App\Models\User;
use App\Models\Venue;
use App\Models\Zone;

class CrowdTest extends TestCase
{
    use RefreshDatabase;

    protected $user;
    protected $zone;

    protected function setUp(): void
    {
        parent::setUp();
        
        $this->user = User::factory()->create();
        
        $venue = Venue::create([
            'name' => 'Test Venue',
            'capacity' => 1000
        ]);

        $this->zone = Zone::create([
            'venue_id' => $venue->id,
            'name' => 'Food Zone',
            'type' => 'food',
            'capacity' => 100,
            'current_density' => 0.50
        ]);
    }

    public function test_can_get_zones()
    {
        $response = $this->actingAs($this->user)->getJson('/api/zones');

        $response->assertStatus(200)
                 ->assertJsonStructure(['zones']);
    }

    public function test_can_get_heatmap_data()
    {
        $response = $this->actingAs($this->user)->getJson('/api/crowd/heatmap');

        $response->assertStatus(200)
                 ->assertJsonStructure(['zones' => [['id', 'name', 'type', 'capacity', 'density']]]);
    }
}
