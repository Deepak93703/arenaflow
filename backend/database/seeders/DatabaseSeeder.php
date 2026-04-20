<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use App\Models\User;
use App\Models\Venue;
use App\Models\Zone;
use App\Models\Event;
use App\Models\Schedule;
use App\Models\Queue;
use App\Models\Notification;

class DatabaseSeeder extends Seeder
{
    public function run()
    {
        // 1. Users
        User::create([
            'name' => 'Admin User',
            'email' => 'admin@arena.com',
            'password' => Hash::make('password'),
            'role' => 'admin',
        ]);

        User::create([
            'name' => 'Demo Attendee',
            'email' => 'attendee@arena.com',
            'password' => Hash::make('password'),
            'role' => 'attendee',
        ]);

        // 2. Venue
        $venue = Venue::create([
            'name' => 'Grand Stadium',
            'capacity' => 80000,
        ]);

        // 3. Zones (using the layout mapped in React)
        $zoneDefs = [
            ['name' => 'North Stand',   'type' => 'seating',  'capacity' => 15000],
            ['name' => 'South Stand',   'type' => 'seating',  'capacity' => 15000],
            ['name' => 'East Stand',    'type' => 'seating',  'capacity' => 25000],
            ['name' => 'West Stand',    'type' => 'seating',  'capacity' => 25000],
            ['name' => 'North Entry',   'type' => 'entry',    'capacity' => 1000],
            ['name' => 'South Entry',   'type' => 'entry',    'capacity' => 1000],
            ['name' => 'Food Court A',  'type' => 'food',     'capacity' => 800],
            ['name' => 'Food Court B',  'type' => 'food',     'capacity' => 800],
            ['name' => 'Restroom NE',   'type' => 'restroom', 'capacity' => 100],
            ['name' => 'Restroom NW',   'type' => 'restroom', 'capacity' => 100],
            ['name' => 'Restroom SE',   'type' => 'restroom', 'capacity' => 100],
            ['name' => 'Restroom SW',   'type' => 'restroom', 'capacity' => 100],
            ['name' => 'Pitch / Field', 'type' => 'field',    'capacity' => 0], // not occupied by crowd usually
        ];

        foreach ($zoneDefs as $z) {
            $zone = Zone::create(array_merge($z, [
                'venue_id' => $venue->id,
                'current_density' => rand(10, 80) / 100, // random initial density
            ]));

            // If entry, food or restroom, give it a queue
            if (in_array($zone->type, ['entry', 'food', 'restroom'])) {
                Queue::create([
                    'zone_id' => $zone->id,
                    'status' => 'open',
                    'estimated_wait_minutes' => rand(5, 25),
                    'now_serving' => rand(1, 50),
                ]);
            }
        }

        // 4. Event
        $event = Event::create([
            'venue_id' => $venue->id,
            'name' => 'Championship Final 2026',
            'starts_at' => now()->addHours(2),
            'ends_at' => now()->addHours(6),
            'status' => 'live',
        ]);

        // 5. Schedule
        Schedule::create([
            'event_id' => $event->id,
            'title' => 'Gates Open',
            'starts_at' => now()->subHour(),
            'ends_at' => now(),
        ]);
        Schedule::create([
            'event_id' => $event->id,
            'title' => 'Opening Ceremony',
            'starts_at' => now()->addHours(1),
            'ends_at' => now()->addHours(2),
        ]);
        Schedule::create([
            'event_id' => $event->id,
            'title' => 'Main Match Kick-off',
            'starts_at' => now()->addHours(2),
            'ends_at' => now()->addHours(5),
            'location_zone_id' => Zone::where('type', 'field')->first()->id ?? null,
        ]);

        // 6. Notifications
        Notification::create([
            'event_id' => $event->id,
            'title' => 'Welcome to the Grand Stadium!',
            'body' => 'Remember to stay hydrated and locate your nearest emergency exits.',
            'type' => 'info',
            'target_role' => 'all',
        ]);
    }
}
