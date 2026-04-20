<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Event;
use App\Models\Schedule;

class ScheduleController extends Controller
{
    public function events()
    {
        $events = Event::orderBy('starts_at')->get();
        return response()->json(['events' => $events]);
    }

    public function eventDetail($id)
    {
        $event = Event::findOrFail($id);
        return response()->json(['event' => $event]);
    }

    public function eventSchedule($id)
    {
        $schedules = Schedule::where('event_id', $id)
            ->with('zone')
            ->orderBy('starts_at')
            ->get()
            ->map(function($s) {
                return [
                    'id' => $s->id,
                    'title' => $s->title,
                    'description' => $s->description,
                    'starts_at' => $s->starts_at,
                    'ends_at' => $s->ends_at,
                    'zone_name' => $s->zone ? $s->zone->name : null,
                ];
            });

        return response()->json(['schedule' => $schedules]);
    }
}
