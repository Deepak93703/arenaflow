<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Queue;
use App\Models\QueueEntry;
use App\Models\Zone;

class QueueController extends Controller
{
    public function index()
    {
        $queues = Queue::with('zone')->get()->map(function($q) {
            return [
                'id' => $q->id,
                'zone_id' => $q->zone_id,
                'zone_name' => $q->zone->name,
                'zone_type' => $q->zone->type,
                'status' => $q->status,
                'estimated_wait' => $q->estimated_wait_minutes,
                'queue_length' => $q->entries()->where('status', 'waiting')->count(),
                'now_serving' => $q->now_serving,
                'density' => $q->zone->current_density,
            ];
        });

        return response()->json(['queues' => $queues]);
    }

    public function join(Request $request, Zone $zone)
    {
        $queue = $zone->queue;
        if (!$queue) {
            return response()->json(['message' => 'No queue for this zone'], 400);
        }

        // Make sure user is not already waiting in *any* queue
        $existingEntry = QueueEntry::where('user_id', $request->user()->id)
                            ->where('status', 'waiting')
                            ->first();

        if ($existingEntry) {
            return response()->json(['message' => 'Already in a queue'], 400);
        }

        $lastToken = $queue->entries()->max('token_number') ?? 0;
        
        $entry = QueueEntry::create([
            'queue_id' => $queue->id,
            'user_id' => $request->user()->id,
            'token_number' => $lastToken + 1,
            'status' => 'waiting',
        ]);

        return response()->json($this->formatToken($entry));
    }

    public function leave(Request $request, $id)
    {
        $queue_entry = QueueEntry::findOrFail($id);
        
        // verify ownership
        if ((int)$queue_entry->user_id !== (int)$request->user()->id) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $queue_entry->update(['status' => 'cancelled']);
        return response()->json(['message' => 'Left queue']);
    }

    public function myToken(Request $request)
    {
        $entry = QueueEntry::where('user_id', $request->user()->id)
                ->where('status', 'waiting')
                ->latest()
                ->first();

        return response()->json($entry ? $this->formatToken($entry) : null);
    }

    private function formatToken(QueueEntry $entry)
    {
        $queue = $entry->queue;
        $ahead = QueueEntry::where('queue_id', $queue->id)
                    ->where('status', 'waiting')
                    ->where('token_number', '<', $entry->token_number)
                    ->count();

        return [
            'id' => $entry->id,
            'zone_id' => $queue->zone_id,
            'zone_name' => $queue->zone->name,
            'token_number' => $entry->token_number,
            'position' => $ahead + 1,
            'estimated_wait' => max(0, $queue->estimated_wait_minutes - ($ahead ? 0 : 0)), // simplified
            'now_serving' => $queue->now_serving,
        ];
    }
}
