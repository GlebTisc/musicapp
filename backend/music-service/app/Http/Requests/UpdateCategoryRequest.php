<?php

namespace App\Http\Requests;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateCategoryRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        $categoryId = $this->route('id');

        return [
            'name' => [
                'sometimes',
                'string',
                'min:1',
                'max:100',
                Rule::unique('mongodb.categories', 'name')->ignore($categoryId, '_id'),
            ],
            'slug' => [
                'sometimes',
                'string',
                'min:1',
                'max:100',
                'regex:/^[a-z0-9-]+$/',
                Rule::unique('mongodb.categories', 'slug')->ignore($categoryId, '_id'),
            ]
        ];
    }
}
