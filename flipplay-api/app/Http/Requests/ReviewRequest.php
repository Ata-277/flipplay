<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

// [REVIEW] UAP: aturan isi ulasan, dipakai saat menambah dan mengubah
class ReviewRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    // Laravel membuang spasi di awal dan akhir sebelum validasi, jadi isi yang cuma spasi dianggap kosong
    public function rules(): array
    {
        return ['content' => ['required', 'string', 'min:10', 'max:500']];
    }

    public function messages(): array
    {
        return [
            'content.required' => 'Ulasan wajib diisi.',
            'content.min' => 'Ulasan minimal 10 karakter.',
            'content.max' => 'Ulasan maksimal 500 karakter.',
        ];
    }
}
