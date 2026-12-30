<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

// [JWT] Modul 5 (2.2 Endpoint Autentikasi): validasi register, role sengaja tidak diterima
class RegisterRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:100'],
            'email' => ['required', 'email', 'unique:users,email'],
            // [JWT] Modul 6 (2. Autentikasi di Frontend): minimal 15 karakter sesuai NIST SP 800-63B Rev. 4
            'password' => ['required', 'string', 'min:15'],
        ];
    }

    public function messages(): array
    {
        return [
            'name.required' => 'Nama wajib diisi.',
            'name.max' => 'Nama maksimal 100 karakter.',
            'email.required' => 'Email wajib diisi.',
            'email.email' => 'Format email belum benar. Contoh: nama@gmail.com.',
            'email.unique' => 'Email ini sudah terdaftar. Masuk, atau pakai email lain.',
            'password.required' => 'Password wajib diisi.',
            'password.min' => 'Password minimal 15 karakter.',
        ];
    }
}
