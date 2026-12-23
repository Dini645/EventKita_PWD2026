<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Event;
use App\Services\ActivityLogger;
use Illuminate\Http\Request;

class EventController extends Controller
{
    private function present(Event $e, ?int $userId): array
    {
        $count = $e->registrations_count ?? $e->registrations()->count();
        return $e->toArray() + [
            'registrations_count' => $count,
            'remaining' => max(0, $e->quota - $count),
            'is_registered' => $userId ? $e->registrations()->where('user_id', $userId)->exists() : false,
        ];
    }

    public function index(Request $r)
    {
        $userId = auth('jwt')->id();
        $q = Event::with('category')->withCount('registrations')->orderBy('event_date');

        if ($s = $r->query('q')) $q->where(fn ($w) => $w->where('title', 'like', "%$s%")->orWhere('location', 'like', "%$s%"));
        if ($c = $r->query('category_id')) $q->where('category_id', $c);
        if ($st = $r->query('status')) $q->where('status', $st);

        $items = $q->paginate((int) $r->query('per_page', 12));
        $items->getCollection()->transform(fn ($e) => $this->present($e, $userId));
        return response()->json($items);
    }

    public function show(Event $event)
    {
        $event->load('category')->loadCount('registrations');
        return response()->json(['data' => $this->present($event, auth('jwt')->id())]);
    }

    private function rules(): array
    {
        return [
            'category_id' => 'required|exists:categories,id',
            'title' => 'required|string|max:150',
            'description' => 'required|string',
            'location' => 'required|string|max:150',
            'event_date' => 'required|date',
            'quota' => 'required|integer|min:1',
            'status' => 'required|in:open,closed,cancelled',
        ];
    }

    public function store(Request $r)
    {
        $event = Event::create($r->validate($this->rules()));
        ActivityLogger::log($r->user()->id, 'event_create', "Event: {$event->title}", $r);
        return response()->json(['data' => $event->load('category')], 201);
    }

    public function update(Request $r, Event $event)
    {
        $event->update($r->validate($this->rules()));
        ActivityLogger::log($r->user()->id, 'event_update', "Event #{$event->id}: {$event->title}", $r);
        return response()->json(['data' => $event->load('category')]);
    }

    public function destroy(Request $r, Event $event)
    {
        $title = $event->title;
        $event->delete();
        ActivityLogger::log($r->user()->id, 'event_delete', "Event dihapus: $title", $r);
        return response()->json(['message' => 'Event dihapus.']);
    }
}
