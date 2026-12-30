<?php

namespace FlipPlay;

class Anime extends Media
{
    public function __construct(
        string $title,
        string $genre,
        string $aura,
        private int $episodes,
    ) {
        parent::__construct($title, $genre, $aura);
    }

    public function unit(): string
    {
        return "Eps";
    }

    public function info(): string
    {
        return "Anime | " . parent::info() . " | {$this->episodes} episode";
    }
}