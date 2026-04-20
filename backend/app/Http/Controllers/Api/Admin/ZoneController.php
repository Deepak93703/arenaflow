<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Zone;

class ZoneController extends Controller
{
    public function index()
    {
        return response()->json([
            'zones' => Zone::all(),
        ]);
    }

    public function updateCrowd(Request $request, Zone $zone)
    {
        $request->validate([
            'density' => 'required|numeric|min:0|max:1',
        ]);

        $zone->update([
            'current_density' => $request->density,
        ]);

        return response()->json(['message' => 'Zone density updated manually']);
    }
}
