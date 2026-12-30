<?php

declare(strict_types=1);

namespace FlipPlay\Contracts;

/**
 * Kontrak untuk semua yang bisa diikuti progresnya (polymorphism + abstraction).
 * Anime, Drama, Manga, dan LightNovel menjawab method yang sama dengan cara masing-masing.
 */
interface Trackable
{
    public function unit(): string;

    public function total(): int;

    public function info(): string;
}
