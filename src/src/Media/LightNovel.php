<?php

declare(strict_types=1);

namespace FlipPlay\Media;

class LightNovel extends Media
{
    public function __construct(
        string $title,
        string $genre,
        string $aura,
        private int $volumes,
    ) {
        // parent:: memanggil constructor milik class Media
        parent::__construct($title, $genre, $aura);
    }

    public function type(): string
    {
        return 'Light novel';
    }

    public function unit(): string
    {
        return 'Vol';
    }

    public function total(): int
    {
        return $this->volumes;
    }
}
