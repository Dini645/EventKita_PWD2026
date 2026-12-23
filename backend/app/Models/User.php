<?php

namespace App\Models;

use Illuminate\Foundation\Auth\User as Authenticatable;

class User extends Authenticatable
{
    const UPDATED_AT = null;

    protected $fillable = ['name', 'email', 'password_hash', 'role'];
    protected $hidden = ['password_hash'];

    public function getAuthPassword()
    {
        return $this->password_hash;
    }

    public function registrations() { return $this->hasMany(Registration::class); }
}
