<?php

namespace FlipPlay;

class Media
{
    public function __construct(
        protected string $title,
        protected string $genre,
        protected string $aura,
    ) {}

    public function getTitle(): string
    {
        return $this->title;
    }

    public function getAura(): string
    {
        return $this->aura;
    }

    // Satuan progres, di-override oleh child class
    public function unit(): string
    {
        return "Bagian";
    }

    public function info(): string
    {
        return "{$this->title} ({$this->genre})";
    }
}