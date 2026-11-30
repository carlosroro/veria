<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Category;
use Illuminate\Http\Request;

class CategoryController extends Controller
{
    // GET /api/categories -> todas las categorías, por orden alfabético
    public function index()
    {
        return Category::orderBy('name')->get();
    }
}
