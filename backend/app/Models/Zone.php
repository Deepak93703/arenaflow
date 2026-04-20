<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Zone extends Model
{
    use HasFactory;

    protected $guarded = [];

    protected $casts = [
        'coordinates_json' => 'array',
        'current_density' => 'decimal:2',
    ];

    public function venue()
    {
        return $this->belongsTo(Venue::class);
    }

    public function crowdReadings()
    {
        return $this->hasMany(CrowdReading::class);
    }

    public function queue()
    {
        return $this->hasOne(Queue::class);
    }
}
