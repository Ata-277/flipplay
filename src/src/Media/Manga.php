<?php

declare(strict_types=1);

namespace FlipPlay\Media;

class Manga extends Media
{
    public function __construct(
        string $title,
        string $genre,
        string $aura,
        private int $chapters,
    ) {
        // parent:: memanggil constructor milik class Media
        parent::__construct($title, $genre, $aura);
    }

    public function type(): string
    {
        return 'Manga';
    }

    public function unit(): string
    {
        return 'Bab';
    }

    public function total(): int
    {
        return $this->chapters;
    }
}
