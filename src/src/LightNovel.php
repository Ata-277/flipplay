<?php

namespace FlipPlay;

class LightNovel extends Media
{
    public function __construct(
        string $title,
        string $genre,
        string $aura,
        private int $volumes,
    ) {
        parent::__construct($title, $genre, $aura);
    }

    public function unit(): string
    {
        return "Vol";
    }

    public function info(): string
    {
        return "Light novel | " . parent::info() . " | {$this->volumes} volume";
    }
}