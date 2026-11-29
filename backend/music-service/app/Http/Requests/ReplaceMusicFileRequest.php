<?php

namespace App\Http\Requests;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class ReplaceMusicFileRequest extends FormRequest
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
            'file' => [
                'required',
                'file',
                'mimes:mp3,wav,flac,ogg,m4a',
                'max:51200',
            ],
        ];
    }


    /**
     * Validation messages
     */
    public function messages(): array
    {
        return [
            'file.required' => 'Audio file is required',
            'file.file'     => 'The uploaded item is not a file',
            'file.mimes'    => 'Allowed formats: mp3, wav, flac, ogg, m4a',
            'file.max'      => 'File size must not exceed 50 MB',
        ];
    }
}
