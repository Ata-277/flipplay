{{-- [BLADE] Modul 5 (5.2 Integrasi API dengan Client): data media ditampilkan dengan Blade --}}
<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Daftar Media FlipPlay</title>
    <style>
        body { font-family: system-ui, sans-serif; max-width: 960px; margin: 2rem auto; padding: 0 1rem; color: #1f2937; }
        table { width: 100%; border-collapse: collapse; }
        th, td { padding: .6rem; border-bottom: 1px solid #d1d5db; text-align: left; }
        img { width: 56px; height: 80px; object-fit: cover; border-radius: 4px; }
    </style>
</head>
<body>
    <h1>Daftar Media FlipPlay</h1>
    <table>
        <thead>
            <tr><th>Cover</th><th>Judul</th><th>Jenis</th><th>Genre</th><th>Studio</th><th>Rating</th></tr>
        </thead>
        <tbody>
            @forelse ($media as $item)
                <tr>
                    <td>
                        @if ($item['cover_url'])
                            <img src="{{ $item['cover_url'] }}" alt="Cover {{ $item['title'] }}">
                        @else
                            -
                        @endif
                    </td>
                    <td>{{ $item['title'] }}</td>
                    <td>{{ $item['type'] }}</td>
                    <td>{{ $item['genre'] }}</td>
                    <td>{{ $item['studio']['name'] ?? '-' }}</td>
                    <td>{{ $item['rating'] ?? '-' }}</td>
                </tr>
            @empty
                <tr><td colspan="6">Belum ada media.</td></tr>
            @endforelse
        </tbody>
    </table>
</body>
</html>
