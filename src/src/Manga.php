<?php

namespace FlipPlay;

class Manga extends Media
{
    public function __construct(
        string $title,
        string $genre,
        string $aura,
        private int $chapters,
    ) {
        parent::__construct($title, $genre, $aura);
    }

    public function unit(): string
    {
        return "Bab";
    }

    public function info(): string
    {
        return "Manga | " . parent::info() . " | {$this->chapters} bab";
    }
}