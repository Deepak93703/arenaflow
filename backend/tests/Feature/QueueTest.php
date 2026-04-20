<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;
use App\Models\User;
use App\Models\Venue;
use App\Models\Zone;
use App\Models\Queue;

class QueueTest extends TestCase
{
    use RefreshDatabase;

    protected $user;
    protected $zone;

    protected function setUp(): void
    {
        parent::setUp();
        $this->withoutExceptionHandling();
        
        $this->user = User::factory()->create();
        
        $venue = Venue::create([
            'name' => 'Test Venue',
            'capacity' => 1000
        ]);

        $this->zone = Zone::create([
            'venue_id' => $venue->id,
            'name' => 'Food Zone',
            'type' => 'food',
            'capacity' => 100
        ]);

        Queue::create([
            'zone_id' => $this->zone->id,
            'status' => 'open'
        ]);
    }

    public function test_user_can_join_queue()
    {
        $response = $this->actingAs($this->user)
                         ->postJson("/api/queues/{$this->zone->id}/join");

        $response->assertStatus(200)
                 ->assertJsonStructure(['id', 'zone_id', 'token_number', 'position']);
        
        $this->assertDatabaseHas('queue_entries', [
            'user_id' => $this->user->id,
            'queue_id' => $this->zone->queue->id,
            'status' => 'waiting'
        ]);
    }

    public function test_user_cannot_join_multiple_queues()
    {
        // Join first queue
        $this->actingAs($this->user)->postJson("/api/queues/{$this->zone->id}/join");

        // Try to join again
        $response = $this->actingAs($this->user)
                         ->postJson("/api/queues/{$this->zone->id}/join");

        $response->assertStatus(400)
                 ->assertJson(['message' => 'Already in a queue']);
    }

    public function test_user_can_leave_queue()
    {
        $joinResponse = $this->actingAs($this->user)->postJson("/api/queues/{$this->zone->id}/join");
        $joinResponse->assertStatus(200);

        $entryId = $joinResponse->json('id');
        $this->assertNotNull($entryId);

        $response = $this->actingAs($this->user)
                         ->deleteJson("/api/queues/{$entryId}/leave");

        $response->assertStatus(200)
                 ->assertJson(['message' => 'Left queue']);

        $this->assertDatabaseHas('queue_entries', [
            'id' => $entryId,
            'status' => 'cancelled'
        ]);
    }
}
