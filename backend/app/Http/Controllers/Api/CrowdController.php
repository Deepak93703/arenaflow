<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use App\Models\Zone;

class CrowdController extends Controller
{
    public function zones()
    {
        $data = Cache::remember('crowd.zones', 5, function () {
            return Zone::all();
        });

        return response()->json([
            'zones' => $data,
        ]);
    }

    public function heatmap()
    {
        $data = Cache::remember('crowd.heatmap', 5, function () {
            return Zone::select('id', 'name', 'type', 'capacity', 'current_density as density')->get();
        });

        return response()->json([
            'zones' => $data
        ]);
    }

    public function routes(Request $request)
    {
        // Provide mock smart routing logic
        $targetZoneId = $request->query('zone_id');
        $targetZone = Zone::find($targetZoneId);

        if (!$targetZone) {
            return response()->json(['message' => 'Zone not found'], 404);
        }

        // Mock routes prioritizing least crowded
        $routes = [
            [
                'id' => 1,
                'name' => 'Route A (via Gate 2)',
                'zone_type' => $targetZone->type,
                'walk_time' => rand(2, 5),
                'density' => rand(10, 40) / 100, // low density mock
            ],
            [
                'id' => 2,
                'name' => 'Route B (via Concourse)',
                'zone_type' => $targetZone->type,
                'walk_time' => rand(5, 8),
                'density' => rand(40, 80) / 100, // med/high density mock
            ]
        ];

        // Ensure sorted by density
        usort($routes, fn($a, $b) => $a['density'] <=> $b['density']);

        // set density levels and calculate recommended
        foreach ($routes as &$r) {
            $r['density_level'] = $r['density'] < 0.4 ? 'low' : ($r['density'] < 0.7 ? 'med' : 'high');
        }

        return response()->json([
            'routes' => $routes
        ]);
    }
}
