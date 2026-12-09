<?php

namespace App\Http\Requests;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateMusicFullRequest extends FormRequest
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
        return [
            'title'       => ['sometimes', 'string', 'min:1', 'max:200'],
            'artist'      => ['sometimes', 'string', 'min:1', 'max:200'],
            'category_id' => [
                'sometimes',
                'string',
                'regex:/^[0-9a-fA-F]{24}$/',
                Rule::exists('mongodb.categories', '_id'),
            ],
            'year'     => ['sometimes', 'nullable', 'integer', 'min:1900', 'max:2100'],
            'duration' => ['sometimes', 'integer', 'min:1'],

            'file'  => ['sometimes', 'file', 'mimes:mp3,wav,flac,ogg,m4a', 'max:51200'],
            'cover' => ['sometimes', 'file', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],

            'views_count' => ['prohibited'],
            'likes_count' => ['prohibited'],
            'url'       => ['prohibited'],
            'cover_url' => ['prohibited'],
        ];
    }
}
