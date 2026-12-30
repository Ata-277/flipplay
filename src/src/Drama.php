<?php

namespace FlipPlay;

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

    public function unit(): string
    {
        return "Eps";
    }

    public function info(): string
    {
        return "Drama | " . parent::info() . " | {$this->episodes} episode | {$this->country}";
    }
}