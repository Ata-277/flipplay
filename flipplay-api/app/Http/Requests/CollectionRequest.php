<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class CollectionRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        if ($this->isMethod('post')) {
            return [
                'media_id' => ['required', 'integer', 'exists:media,id'],
                'progress' => ['sometimes', 'integer', 'min:0'],
            ];
        }

        return [
            'progress' => ['required', 'integer', 'min:0'],
        ];
    }

    public function messages(): array
    {
        return [
            'media_id.required' => 'media_id wajib diisi.',
            'media_id.exists' => 'Judul ini sudah tidak ada di FlipPlay.',
            'progress.required' => 'Progres wajib diisi.',
            'progress.min' => 'Progres tidak boleh negatif.',
        ];
    }
}
