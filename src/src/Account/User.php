<?php

declare(strict_types=1);

namespace FlipPlay\Account;

use FlipPlay\Contracts\Trackable;
use InvalidArgumentException;

class User
{
    /** @var array<int, array{media: Trackable, progress: int}> */
    private array $following = [];

    public function __construct(private string $name) {}

    public function getName(): string
    {
        return $this->name;
    }

    // Menerima apa saja yang Trackable (polymorphism)
    public function follow(Trackable $media, int $progress = 0): void
    {
        if ($progress < 0 || $progress > $media->total()) {
            throw new InvalidArgumentException("Progres harus 0 sampai {$media->total()}.");
        }
        $this->following[] = ['media' => $media, 'progress' => $progress];
    }

    public function updateProgress(string $title, int $progress): bool
    {
        foreach ($this->following as $i => $item) {
            if ($item['media']->getTitle() === $title) {
                $this->following[$i]['progress'] = min($progress, $item['media']->total());
                return true;
            }
        }
        return false;
    }

    public function unfollow(string $title): void
    {
        $this->following = array_values(array_filter(
            $this->following,
            fn(array $item): bool => $item['media']->getTitle() !== $title
        ));
    }

    // 5. Koleksi media milik pengguna
    public function collection(): array
    {
        return $this->following;
    }

    public function percent(array $item): int
    {
        return (int) round($item['progress'] / max(1, $item['media']->total()) * 100);
    }

    public function status(array $item): string
    {
        // Kondisional dengan match (PHP 8)
        return match (true) {
            $item['progress'] === 0 => 'Plan to watch',
            $item['progress'] >= $item['media']->total() => 'Tamat',
            default => 'Sedang diikuti',
        };
    }
}
