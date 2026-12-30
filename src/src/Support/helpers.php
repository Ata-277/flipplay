<?php

declare(strict_types=1);

/*
 * Fungsi prosedural pembantu tampilan terminal.
 * Sengaja dibiarkan prosedural sebagai pembanding dengan class OOP di folder lain.
 */

function heading(string $text): void
{
    echo PHP_EOL . str_repeat('=', 60) . PHP_EOL;
    echo ' ' . strtoupper($text) . PHP_EOL;
    echo str_repeat('=', 60) . PHP_EOL;
}

function progressBar(int $percent, int $width = 20): string
{
    $filled = intdiv($percent * $width, 100);
    return '[' . str_repeat('#', $filled) . str_repeat('.', $width - $filled) . "] {$percent}%";
}

function showList(array $items): void
{
    if (count($items) === 0) {
        echo 'Tidak ada media yang cocok.' . PHP_EOL;
        return;
    }
    foreach ($items as $i => $media) {
        echo ($i + 1) . '. ' . $media->info() . PHP_EOL;
    }
}
