<?php

declare(strict_types=1);

namespace FlipPlay\Library;

use FlipPlay\Media\Media;

class Library
{
    /** @var Media[] */
    private array $items = [];

    // 1. Menambahkan media ke library
    public function addMedia(Media ...$media): void
    {
        foreach ($media as $item) {
            array_push($this->items, $item);
        }
    }

    // 2. Menampilkan daftar media
    public function all(): array
    {
        return $this->items;
    }

    public function count(): int
    {
        return count($this->items);
    }

    // 3. Mencari media berdasarkan judul (tidak peka huruf besar/kecil)
    public function search(string $keyword): array
    {
        $result = [];
        foreach ($this->items as $media) {
            if (stripos($media->getTitle(), $keyword) !== false) {
                $result[] = $media;
            }
        }
        return $result;
    }

    // 4. Ambil satu media untuk ditampilkan detailnya
    public function find(string $title): ?Media
    {
        foreach ($this->items as $media) {
            if (strcasecmp($media->getTitle(), $title) === 0) {
                return $media;
            }
        }
        return null;
    }

    // Filter aura, sama seperti tombol di Radar Otaku
    public function filterByAura(string $aura): array
    {
        return array_values(array_filter($this->items, fn(Media $m): bool => $m->getAura() === $aura));
    }

    public function filterByType(string $type): array
    {
        return array_values(array_filter($this->items, fn(Media $m): bool => $m->type() === $type));
    }

    // Urutkan dari rating tertinggi
    public function topRated(int $limit = 3): array
    {
        $sorted = $this->items;
        usort($sorted, fn(Media $a, Media $b): int => $b->getRating() <=> $a->getRating());
        return array_slice($sorted, 0, $limit);
    }
}
