<?php

namespace App\Services;

use App\Models\ActivityLog;
use Illuminate\Http\Request;

class ActivityLogger
{
    public static function log(?int $userId, string $action, ?string $description = null, ?Request $request = null): void
    {
        ActivityLog::create([
            'user_id' => $userId,
            'action' => $action,
            'description' => $description,
            'ip_address' => ($request ?? request())->ip(),
        ]);
    }
}
