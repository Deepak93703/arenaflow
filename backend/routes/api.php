<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\CrowdController;
use App\Http\Controllers\Api\QueueController;
use App\Http\Controllers\Api\ScheduleController;
use App\Http\Controllers\Api\NotificationController;
use App\Http\Controllers\Api\Admin\DashboardController;
use App\Http\Controllers\Api\Admin\ZoneController;
use App\Http\Controllers\Api\Admin\AlertController;

Route::post('/auth/register', [AuthController::class, 'register']);
Route::post('/auth/login', [AuthController::class, 'login']);

Route::middleware('auth:sanctum')->group(function () {
    Route::post('/auth/logout', [AuthController::class, 'logout']);
    Route::get('/me', [AuthController::class, 'me']);

    // Events
    Route::get('/events', [ScheduleController::class, 'events']);
    Route::get('/events/{id}', [ScheduleController::class, 'eventDetail']);
    Route::get('/events/{id}/schedule', [ScheduleController::class, 'eventSchedule']);

    // Crowd
    Route::get('/zones', [CrowdController::class, 'zones']);
    Route::get('/crowd/heatmap', [CrowdController::class, 'heatmap']);
    Route::get('/crowd/routes', [CrowdController::class, 'routes']);

    // Queues
    Route::get('/queues', [QueueController::class, 'index']);
    Route::post('/queues/{zone}/join', [QueueController::class, 'join']);
    Route::delete('/queues/{id}/leave', [QueueController::class, 'leave']);
    Route::get('/queues/my-token', [QueueController::class, 'myToken']);

    // Notifications
    Route::get('/notifications', [NotificationController::class, 'index']);
    Route::patch('/notifications/{notification}/read', [NotificationController::class, 'markRead']);
    Route::patch('/notifications/read-all', [NotificationController::class, 'markAllRead']);

    // Admin Routes
    Route::middleware('role:admin,staff')->prefix('admin')->group(function () {
        Route::get('/dashboard', [DashboardController::class, 'index']);
        
        Route::get('/zones', [ZoneController::class, 'index']);
        Route::patch('/zones/{zone}/crowd', [ZoneController::class, 'updateCrowd']);
        
        Route::middleware('role:admin')->group(function () {
            Route::post('/alerts', [AlertController::class, 'sendAlert']);
            Route::patch('/queues/{queue}/close', [QueueController::class, 'closeQueue']);
            Route::get('/queues', [QueueController::class, 'allQueues']);
        });
    });
});
