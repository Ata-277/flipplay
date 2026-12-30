<?php

declare(strict_types=1);

/*
 * FlipPlay Backend Engine - simulasi terminal (Demo Modul 3).
 * Jalankan:  php index.php
 * Opsional:  php index.php "kata kunci"   -> mencari judul lain
 */

require __DIR__ . '/bootstrap.php';

use FlipPlay\Media\Media;

// Variabel dan tipe data dasar
$appName = 'FlipPlay';          // string
$version = 3.0;                 // float
$isOnline = true;               // bool
$keyword = $argv[1] ?? 'kaisen'; // dari argumen terminal, default "kaisen"

echo "{$appName} Backend Engine v{$version}" . ($isOnline ? ' (online)' : '') . PHP_EOL;

$library = seedLibrary();
$user = seedUser($library);

// 1. Menambahkan media ke library
heading('1. Menambahkan media ke library');
echo "Berhasil menambahkan {$library->count()} media. Object Media dibuat: " . Media::createdCount() . PHP_EOL;

// 2. Menampilkan daftar media yang tersedia
heading('2. Daftar media FlipPlay');
showList($library->all());

// 3. Mencari media berdasarkan judul
heading("3. Cari judul: \"{$keyword}\"");
$found = $library->search($keyword);
showList($found);

// 4. Menampilkan informasi detail suatu media
heading('4. Detail media');
if (count($found) > 0) {
    $media = $found[0];
    $detail = [
        'Judul'  => $media->getTitle(),
        'Tipe'   => $media->type(),
        'Genre'  => $media->getGenre(),
        'Aura'   => $media->getAura(),
        'Jumlah' => $media->total() . ' ' . $media->unit(),
        'Rating' => $media->getRating(),
    ];
    foreach ($detail as $label => $value) {
        echo str_pad($label, 8) . ': ' . $value . PHP_EOL;
    }
} else {
    echo "Media \"{$keyword}\" tidak ditemukan." . PHP_EOL;
}

// 5. Menampilkan koleksi media milik pengguna
heading("5. Koleksi milik {$user->getName()}");
$user->updateProgress('Re:Zero', 20); // baru lanjut baca 8 volume
foreach ($user->collection() as $item) {
    $m = $item['media'];
    echo str_pad($m->getTitle(), 32) . progressBar($user->percent($item))
        . "  {$item['progress']}/{$m->total()} {$m->unit()}  ({$user->status($item)})" . PHP_EOL;
}

// Bonus: filter aura & top rating
heading('Bonus: filter aura');
foreach (Media::AURAS as $aura) {
    $titles = array_map(fn(Media $m): string => $m->getTitle(), $library->filterByAura($aura));
    echo str_pad($aura, 11) . ': ' . (count($titles) ? implode(', ', $titles) : '-') . PHP_EOL;
}

heading('Bonus: top 3 rating');
$rank = 1;
$top = $library->topRated(3);
while ($rank <= count($top)) {
    echo "#{$rank} " . $top[$rank - 1]->getTitle() . ' (★ ' . $top[$rank - 1]->getRating() . ')' . PHP_EOL;
    $rank++;
}

// Bonus: encapsulation menolak data yang salah
heading('Bonus: validasi data');
try {
    $library->find('One Piece')->rate(11);
} catch (InvalidArgumentException $e) {
    echo 'Ditolak: ' . $e->getMessage() . PHP_EOL;
}

echo PHP_EOL . 'Simulasi selesai. Sayonara!' . PHP_EOL;
