<?php

namespace App\Http\Controllers;

use App\Http\Requests\IndexCategoryRequest;
use App\Http\Requests\StoreCategoryRequest;
use App\Http\Requests\UpdateCategoryRequest;
use App\Http\Resources\CategoryResource;
use App\Models\Category;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class CategoryController extends Controller
{
    /**
     * Get list of categories
     */
    public function index(IndexCategoryRequest $request): JsonResponse
    {
        $page = (int) $request->input('page', 1);
        $search = $request->input('search');
        $perPage = 10;

        $query = Category::query();

        if ($search !== null) {
            $escaped = preg_quote($search, '/');
            $query->where(function ($q) use ($escaped) {
                $q->where('name', 'regex', "/{$escaped}/i")
                    ->orWhere('slug', 'regex', "/{$escaped}/i");
            });
        }

        $total = $query->count();
        $items = $query->orderBy('created_at', 'desc')
            ->skip(($page - 1) * $perPage)
            ->take($perPage)
            ->get();

        return response()->json([
            'status' => 'success',
            'data' => [
                'items' => CategoryResource::collection($items),
                'total' => $total,
            ],
        ]);
    }


    /**
     * Get all categories
     */
    public function all()
    {
        $categories = Category::query()->get(['name', 'slug']);

        return response()->json([
            'status' => 'success',
            'data' => [
                'items' => $categories,
                'total' => count($categories)
            ]
        ]);
    }


    /**
     * Get category
     */
    public function show(string $id): JsonResponse
    {
        $category = Category::findOrFail($id);
        return response()->json([
            'status' => 'success',
            'data' => new CategoryResource($category),
        ]);
    }


    /**
     * Create a new category
     */
    public function store(StoreCategoryRequest $request): JsonResponse
    {
        $category = Category::create($request->validated());
        return response()->json([
            'status' => 'success',
            'data' => new CategoryResource($category),
        ], 201);
    }


    /**
     * Update the category
     */
    public function update(UpdateCategoryRequest $request, string $id): JsonResponse
    {
        $category = Category::findOrFail($id);
        $category->fill($request->validated())->save();
        return response()->json([
            'status' => 'success',
            'data' => new CategoryResource($category),
        ]);
    }


    /**
     * Delete the category
     */
    public function destroy(string $id): JsonResponse
    {
        $category = Category::findOrFail($id);

        // cancel deletion if music has an attached category
        if ($category->music()->exists()) {
            abort(409, 'Category has music attached');
        }

        $category->delete();
        return response()->json(['status' => 'success']);
    }


    /**
     * Get random categories for the main page
     */
    public function random(Request $request): JsonResponse
    {
        $categories = Category::raw(function ($collection) {
            return $collection->aggregate([
                ['$sample' => ['size' => 5]],
            ]);
        });

        return response()->json([
            'status' => 'success',
            'data'   => [
                'items' => $categories->map(fn($c) => [
                    '_id'  => (string) $c->_id,
                    'name' => $c->name,
                    'slug' => $c->slug,
                ]),
                'total' => $categories->count(),
            ],
        ]);
    }
}
