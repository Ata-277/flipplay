<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

// [RBAC] Modul 6 (Demo Creator Studio): validasi tambah dan ubah studio
class StudioRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:100', Rule::unique('studios', 'name')->ignore($this->route('studio'))],
            'country' => ['required', 'string', 'max:50'],
        ];
    }

    public function messages(): array
    {
        return [
            'name.required' => 'Nama studio wajib diisi.',
            'name.max' => 'Nama studio maksimal 100 karakter.',
            'name.unique' => 'Studio ini sudah ada.',
            'country.required' => 'Negara wajib diisi.',
            'country.max' => 'Negara maksimal 50 karakter.',
        ];
    }
}
