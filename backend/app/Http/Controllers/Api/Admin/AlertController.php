<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Notification;
use App\Http\Requests\Admin\SendAlertRequest;

class AlertController extends Controller
{
    public function sendAlert(SendAlertRequest $request)
    {

        $notification = Notification::create([
            'title' => $request->title,
            'body' => $request->body,
            'type' => $request->type,
            'target_role' => $request->target_role,
        ]);

        return response()->json(['message' => 'Alert sent', 'notification' => $notification]);
    }
}
