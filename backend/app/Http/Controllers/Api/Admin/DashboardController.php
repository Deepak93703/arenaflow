<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use App\Models\Zone;
use App\Models\Queue;
use App\Models\User;
use App\Models\Notification;

class DashboardController extends Controller
{
    public function index()
    {
        return Cache::remember('admin.dashboard.data', 15, function () {
            $zones = Zone::with('queue.entries')->get()->map(function($z) {
                $queue = $z->queue;
                $queueLen = $queue ? $queue->entries->where('status', 'waiting')->count() : 0;
                return [
                    'id' => $z->id,
                    'name' => $z->name,
                    'type' => $z->type,
                    'density' => $z->current_density,
                    'queue_length' => $queueLen,
                    'estimated_wait' => $queue ? $queue->estimated_wait_minutes : null,
                ];
            });

            $stats = [
                'total_attendees' => User::where('role', 'attendee')->count() * rand(10, 50),
                'active_queues' => Queue::where('status', 'open')->count(),
                'avg_wait_time' => round(Queue::avg('estimated_wait_minutes') ?? 0),
                'crowd_alerts' => Notification::whereIn('type', ['warning', 'emergency'])->count(),
                'delta_attendees' => '+42',
            ];

            return response()->json([
                'stats' => $stats,
                'zones' => $zones,
                'recent_alerts' => Notification::orderByDesc('created_at')->limit(5)->get(),
            ]);
        });
    }
}
