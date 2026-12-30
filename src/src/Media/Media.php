<?php

declare(strict_types=1);

namespace FlipPlay\Media;

use FlipPlay\Contracts\Trackable;
use InvalidArgumentException;

/**
 * Parent class semua media. Dibuat abstract karena "media" saja tidak punya bentuk nyata:
 * yang ada hanya Anime, Drama, Manga, atau LightNovel (abstraction).
 */
abstract class Media implements Trackable
{
    // Konstanta class, diakses lewat self:: atau Media::
    public const AURAS = ['energy', 'melancholy', 'binge', 'isekai'];

    // Property static milik class, bukan milik object
    private static int $created = 0;

    private float $rating = 0.0;

    public function __construct(
        protected string $title,
        protected string $genre,
        protected string $aura,
    ) {
        if (!in_array($aura, self::AURAS, true)) {
            throw new InvalidArgumentException("Aura '{$aura}' tidak dikenal. Pilihan: " . implode(', ', self::AURAS));
        }
        self::$created++;
    }

    // Method abstract: wajib dibuat oleh setiap child class
    abstract public function type(): string;

    abstract public function unit(): string;

    abstract public function total(): int;

    public static function createdCount(): int
    {
        return self::$created;
    }

    public function getTitle(): string
    {
        return $this->title;
    }

    public function getGenre(): string
    {
        return $this->genre;
    }

    public function getAura(): string
    {
        return $this->aura;
    }

    public function getRating(): float
    {
        return $this->rating;
    }

    // Encapsulation: rating hanya bisa diubah lewat method yang memvalidasi nilainya
    public function rate(float $score): static
    {
        if ($score < 0 || $score > 10) {
            throw new InvalidArgumentException('Rating harus 0 sampai 10.');
        }
        $this->rating = $score;
        return $this;
    }

    public function info(): string
    {
        $rating = $this->rating > 0 ? " | ★ {$this->rating}" : '';
        return "{$this->type()} | {$this->title} ({$this->genre}) | {$this->total()} {$this->unit()}{$rating}";
    }
}
