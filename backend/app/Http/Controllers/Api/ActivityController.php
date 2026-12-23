<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\ActivityLog;
use Illuminate\Http\Request;

class ActivityController extends Controller
{
    public function index(Request $r)
    {
        $q = ActivityLog::with('user:id,name,email')->latest('id');
        if ($a = $r->query('action')) $q->where('action', $a);
        return response()->json($q->paginate((int) $r->query('per_page', 20)));
    }
}
