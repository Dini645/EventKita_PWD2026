<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Services\ActivityLogger;
use Illuminate\Http\Request;

class CategoryController extends Controller
{
    public function index()
    {
        return response()->json(['data' => Category::withCount('events')->orderBy('name')->get()]);
    }

    public function store(Request $r)
    {
        $data = $r->validate(['name' => 'required|string|max:60|unique:categories,name']);
        $c = Category::create($data);
        ActivityLogger::log($r->user()->id, 'category_create', "Kategori: {$c->name}", $r);
        return response()->json(['data' => $c], 201);
    }

    public function update(Request $r, Category $category)
    {
        $data = $r->validate(['name' => "required|string|max:60|unique:categories,name,{$category->id}"]);
        $category->update($data);
        ActivityLogger::log($r->user()->id, 'category_update', "Kategori #{$category->id}", $r);
        return response()->json(['data' => $category]);
    }

    public function destroy(Request $r, Category $category)
    {
        if ($category->events()->exists()) {
            return response()->json(['message' => 'Kategori masih dipakai oleh event.'], 409);
        }
        $category->delete();
        ActivityLogger::log($r->user()->id, 'category_delete', "Kategori #{$category->id}", $r);
        return response()->json(['message' => 'Kategori dihapus.']);
    }
}
