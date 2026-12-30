<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

// [JWT] Modul 5 (2.2 Endpoint Autentikasi): validasi login
class LoginRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'email' => ['required', 'email'],
            'password' => ['required', 'string'],
        ];
    }

    public function messages(): array
    {
        return [
            'email.required' => 'Email wajib diisi.',
            'email.email' => 'Format email belum benar. Contoh: nama@gmail.com.',
            'password.required' => 'Password wajib diisi.',
        ];
    }
}
