<?php

declare(strict_types=1);

namespace FlipPlay\Media;

class Anime extends Media
{
    public function __construct(
        string $title,
        string $genre,
        string $aura,
        private int $episodes,
    ) {
        // parent:: memanggil constructor milik class Media
        parent::__construct($title, $genre, $aura);
    }

    public function type(): string
    {
        return 'Anime';
    }

    public function unit(): string
    {
        return 'Eps';
    }

    public function total(): int
    {
        return $this->episodes;
    }
}
