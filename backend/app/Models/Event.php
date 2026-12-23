<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Event extends Model
{
    const UPDATED_AT = null;
    protected $fillable = ['category_id', 'title', 'description', 'location', 'event_date', 'quota', 'status'];
    protected $casts = ['event_date' => 'datetime', 'quota' => 'integer'];

    public function category() { return $this->belongsTo(Category::class); }
    public function registrations() { return $this->hasMany(Registration::class); }
}
