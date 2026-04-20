<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Notification;

class NotificationController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->user();
        
        $notifications = Notification::where(function($q) use ($user) {
            $q->where('target_role', 'all')
              ->orWhere('target_role', $user->role)
              ->orWhere('user_id', $user->id);
        })
        ->orderByDesc('created_at')
        ->limit(20)
        ->get();

        return response()->json(['notifications' => $notifications]);
    }

    public function markRead(Request $request, Notification $notification)
    {
        // Simple mock since notifications are shared.
        // In reality, this requires a pivot table `user_notification` to track read status per user
        // For hackathon/simplicity, we just return ok, or we could leave it.
        return response()->json(['message' => 'Read']);
    }

    public function markAllRead(Request $request)
    {
        return response()->json(['message' => 'All marked as read']);
    }
}
