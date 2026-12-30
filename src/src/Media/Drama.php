<?php

declare(strict_types=1);

namespace FlipPlay\Media;

class Drama extends Media
{
    public function __construct(
        string $title,
        string $genre,
        string $aura,
        private int $episodes,
        private string $country,
    ) {
        parent::__construct($title, $genre, $aura);
    }

    public function type(): string
    {
        return 'Drama';
    }

    public function unit(): string
    {
        return 'Eps';
    }

    public function total(): int
    {
        return $this->episodes;
    }

    // Override: info() parent ditambah negara asal drama
    public function info(): string
    {
        return parent::info() . " | {$this->country}";
    }
}
