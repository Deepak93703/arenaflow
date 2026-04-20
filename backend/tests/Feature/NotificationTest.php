<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;
use App\Models\User;
use App\Models\Notification;

class NotificationTest extends TestCase
{
    use RefreshDatabase;

    protected $admin;
    protected $attendee;

    protected function setUp(): void
    {
        parent::setUp();
        
        $this->admin = User::factory()->create(['role' => 'admin']);
        $this->attendee = User::factory()->create(['role' => 'attendee']);
        
        Notification::create([
            'title' => 'Test Global Alert',
            'body' => 'This is a test notification.',
            'type' => 'info',
            'target_role' => 'all',
        ]);
    }

    public function test_users_can_see_notifications()
    {
        $response = $this->actingAs($this->attendee)->getJson('/api/notifications');

        $response->assertStatus(200)
                 ->assertJsonCount(1, 'notifications');
    }

    public function test_users_can_mark_notification_as_read()
    {
        $notification = Notification::first();
        
        $response = $this->actingAs($this->attendee)->patchJson("/api/notifications/{$notification->id}/read");

        $response->assertStatus(200)
                 ->assertJson(['message' => 'Read']);
    }

    public function test_admin_can_send_alert()
    {
        $response = $this->actingAs($this->admin)->postJson('/api/admin/alerts', [
            'title' => 'Emergency',
            'body' => 'Evacuate now',
            'type' => 'emergency',
            'target_role' => 'all',
        ]);

        $response->assertStatus(200)
                 ->assertJsonStructure(['message', 'notification']);
        
        $this->assertDatabaseHas('notifications', ['title' => 'Emergency']);
    }

    public function test_attendee_cannot_send_alert()
    {
        $response = $this->actingAs($this->attendee)->postJson('/api/admin/alerts', [
            'title' => 'Emergency',
            'body' => 'Evacuate now',
            'type' => 'emergency',
            'target_role' => 'all',
        ]);

        $response->assertStatus(403);
    }
}
