<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Venue extends Model
{
    use HasFactory;

    protected $guarded = [];

    protected $casts = [
        'layout_json' => 'array',
        'lat' => 'decimal:8',
        'lng' => 'decimal:8',
    ];

    public function zones()
    {
        return $this->hasMany(Zone::class);
    }

    public function events()
    {
        return $this->hasMany(Event::class);
    }
}
