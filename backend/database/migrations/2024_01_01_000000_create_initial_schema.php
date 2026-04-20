<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class CreateInitialSchema extends Migration
{
    public function up()
    {
        // 1. users
        Schema::create('users', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('email')->unique();
            $table->timestamp('email_verified_at')->nullable();
            $table->string('password');
            $table->enum('role', ['admin', 'staff', 'attendee'])->default('attendee');
            $table->string('language', 5)->default('en');
            $table->string('phone')->nullable();
            $table->rememberToken();
            $table->timestamps();
        });

        // 2. venues
        Schema::create('venues', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->integer('capacity');
            $table->json('layout_json')->nullable();
            $table->decimal('lat', 10, 8)->nullable();
            $table->decimal('lng', 11, 8)->nullable();
            $table->timestamps();
        });

        // 3. zones
        Schema::create('zones', function (Blueprint $table) {
            $table->id();
            $table->foreignId('venue_id')->constrained()->cascadeOnDelete();
            $table->string('name');
            $table->enum('type', ['entry', 'exit', 'food', 'restroom', 'seating', 'field']);
            $table->integer('capacity')->default(0);
            $table->json('coordinates_json')->nullable();
            // current real-time state for caching/quick access
            $table->decimal('current_density', 3, 2)->default(0.00); 
            $table->timestamps();
        });

        // 4. events
        Schema::create('events', function (Blueprint $table) {
            $table->id();
            $table->foreignId('venue_id')->constrained()->cascadeOnDelete();
            $table->string('name');
            $table->text('description')->nullable();
            $table->dateTime('starts_at');
            $table->dateTime('ends_at');
            $table->enum('status', ['upcoming', 'live', 'completed', 'cancelled'])->default('upcoming');
            $table->timestamps();
        });

        // 5. crowd_readings
        Schema::create('crowd_readings', function (Blueprint $table) {
            $table->id();
            $table->foreignId('zone_id')->constrained()->cascadeOnDelete();
            $table->decimal('density', 3, 2); // 0.00 to 1.00
            $table->integer('count');
            $table->timestamp('recorded_at');
            $table->index(['zone_id', 'recorded_at']);
        });

        // 6. queues (representing the active queue for a zone)
        Schema::create('queues', function (Blueprint $table) {
            $table->id();
            $table->foreignId('zone_id')->constrained()->cascadeOnDelete();
            $table->enum('status', ['open', 'busy', 'closed'])->default('open');
            $table->integer('estimated_wait_minutes')->default(0);
            $table->integer('now_serving')->default(0); // current token number
            $table->timestamps();
        });

        // 7. queue_entries
        Schema::create('queue_entries', function (Blueprint $table) {
            $table->id();
            $table->foreignId('queue_id')->constrained()->cascadeOnDelete();
            $table->foreignId('user_id')->nullable()->constrained()->nullOnDelete();
            $table->integer('token_number');
            $table->enum('status', ['waiting', 'serving', 'done', 'cancelled'])->default('waiting');
            $table->timestamp('joined_at')->useCurrent();
            $table->timestamp('served_at')->nullable();
        });

        // 8. schedules
        Schema::create('schedules', function (Blueprint $table) {
            $table->id();
            $table->foreignId('event_id')->constrained()->cascadeOnDelete();
            $table->string('title');
            $table->text('description')->nullable();
            $table->dateTime('starts_at');
            $table->dateTime('ends_at');
            $table->foreignId('location_zone_id')->nullable()->constrained('zones')->nullOnDelete();
            $table->timestamps();
        });

        // 9. notifications
        Schema::create('notifications', function (Blueprint $table) {
            $table->id();
            $table->foreignId('event_id')->nullable()->constrained()->cascadeOnDelete();
            $table->string('title');
            $table->text('body');
            $table->enum('type', ['info', 'warning', 'emergency', 'announcement'])->default('info');
            $table->enum('target_role', ['all', 'admin', 'staff', 'attendee'])->default('all');
            $table->foreignId('user_id')->nullable()->constrained()->cascadeOnDelete(); // if targeted to specific user
            $table->boolean('is_read')->default(false);
            $table->timestamp('read_at')->nullable();
            $table->timestamps();
        });
    }

    public function down()
    {
        Schema::dropIfExists('notifications');
        Schema::dropIfExists('schedules');
        Schema::dropIfExists('queue_entries');
        Schema::dropIfExists('queues');
        Schema::dropIfExists('crowd_readings');
        Schema::dropIfExists('events');
        Schema::dropIfExists('zones');
        Schema::dropIfExists('venues');
        // Let's keep the user drop to avoid conflicts if rollback. Default migration has it too.
    }
}
