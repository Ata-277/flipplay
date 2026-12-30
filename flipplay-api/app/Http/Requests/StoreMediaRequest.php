<?php

namespace App\Http\Requests;

use App\Models\Media;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreMediaRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        // PATCH: field boleh tidak dikirim, tapi kalau dikirim tidak boleh kosong
        $required = $this->isMethod('post') ? ['required'] : ['sometimes', 'required'];
        $mediaId = $this->route('media')?->id;

        return [
            'title' => [...$required, 'string', 'max:150', Rule::unique('media', 'title')->ignore($mediaId)->withoutTrashed()],
            'type' => [...$required, Rule::in(Media::TYPES)],
            'genre' => [...$required, 'string', 'max:50'],
            'aura' => [...$required, Rule::in(Media::AURAS)],
            'total' => [...$required, 'integer', 'min:1', 'max:5000'],
            'synopsis' => ['nullable', 'string', 'max:2000'],
            'rating' => ['nullable', 'numeric', 'between:0,10'],
            'cover_url' => ['nullable', 'url', 'max:255'],
            // [FILE UPLOAD] Modul 5 (4.3 File Upload): validasi tipe dan ukuran file, maksimal 2 MB
            'cover' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
            'studio_id' => ['nullable', 'integer', 'exists:studios,id'],
        ];
    }

    public function messages(): array
    {
        return [
            'title.required' => 'Judul wajib diisi.',
            'title.max' => 'Judul maksimal 150 karakter.',
            'title.unique' => 'Judul ini sudah ada di FlipPlay.',
            'type.required' => 'Tipe wajib dipilih.',
            'type.in' => 'Tipe harus salah satu dari: '.implode(', ', Media::TYPES).'.',
            'genre.required' => 'Genre wajib diisi.',
            'genre.max' => 'Genre maksimal 50 karakter.',
            'aura.required' => 'Suasana wajib dipilih.',
            'aura.in' => 'Suasana harus salah satu dari: '.implode(', ', Media::AURAS).'.',
            'total.required' => 'Jumlah episode wajib diisi.',
            'total.integer' => 'Jumlah episode harus berupa angka bulat.',
            'total.min' => 'Jumlah episode minimal 1.',
            'total.max' => 'Jumlah episode maksimal 5000.',
            'synopsis.max' => 'Sinopsis maksimal 2000 karakter.',
            'rating.numeric' => 'Rating harus berupa angka.',
            'rating.between' => 'Rating harus antara 0 dan 10.',
            'cover_url.url' => 'Sampul harus berupa URL yang valid.',
            'cover.image' => 'Sampul harus berupa gambar.',
            'cover.mimes' => 'Sampul harus berformat JPG, PNG, atau WebP.',
            'cover.max' => 'Ukuran sampul maksimal 2 MB.',
            'studio_id.exists' => 'Studio ini sudah tidak ada. Pilih studio lain.',
        ];
    }
}
