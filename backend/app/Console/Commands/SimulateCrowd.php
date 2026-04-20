<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use App\Models\Zone;
use App\Models\CrowdReading;
use App\Models\Queue;

class SimulateCrowd extends Command
{
    protected $signature = 'crowd:simulate';
    protected $description = 'Simulate real-time crowd movement and density updates';

    public function handle()
    {
        $zones = Zone::all();

        foreach ($zones as $zone) {
            // Randomly fluctuate density by -5% to +5%
            $fluctuation = (rand(-5, 5) / 100);
            $newDensity = max(0.0, min(1.0, $zone->current_density + $fluctuation));

            $zone->update(['current_density' => $newDensity]);

            // Save reading for analytics
            CrowdReading::create([
                'zone_id' => $zone->id,
                'density' => $newDensity,
                'count' => round($zone->capacity * $newDensity),
                'recorded_at' => now(),
            ]);

            // If there's a queue, adjust its wait time based on density
            if ($zone->queue) {
                $queue = $zone->queue;
                $activeWaiting = $queue->entries()->where('status', 'waiting')->count();
                
                $wait = $activeWaiting * rand(1, 3); // simple mock algorithm
                
                // Randomly "serve" people occasionally
                if (rand(0, 100) > 60 && $activeWaiting > 0) {
                    $toServe = $queue->entries()->where('status', 'waiting')->oldest()->first();
                    if ($toServe) {
                        $toServe->update(['status' => 'done']);
                        $queue->now_serving = $toServe->token_number;
                    }
                }

                $queue->estimated_wait_minutes = $wait;
                $queue->save();
            }
        }

        $this->info('Crowd density simulated.');
    }
}
