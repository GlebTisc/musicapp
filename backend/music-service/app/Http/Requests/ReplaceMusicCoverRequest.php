<?php

namespace App\Http\Requests;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class ReplaceMusicCoverRequest extends FormRequest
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
            'cover' => [
                'required',
                'file',
                'image',
                'mimes:jpg,jpeg,png,webp',
                'max:5120',
            ],
        ];
    }


    /**
     * Validation messages
     */
    public function messages(): array
    {
        return [
            'cover.required' => 'Cover image is required',
            'cover.file'     => 'The uploaded item is not a file',
            'cover.image'    => 'The file must be an image',
            'cover.mimes'    => 'Allowed formats: jpg, jpeg, png, webp',
            'cover.max'      => 'Cover size must not exceed 5 MB',
        ];
    }
}
