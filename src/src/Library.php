<?php

namespace FlipPlay;

class Library
{
    private array $items = [];

    public function addMedia(Media $media): void
    {
        $this->items[] = $media;
    }

    public function all(): array
    {
        return $this->items;
    }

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

    // Sama seperti tombol aura di Vibe Grid
    public function filterByAura(string $aura): array
    {
        return array_values(array_filter(
            $this->items,
            fn(Media $media) => $media->getAura() === $aura
        ));
    }
}