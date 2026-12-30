<?php

namespace FlipPlay;

class User
{
    private array $following = [];

    public function __construct(private string $name) {}

    public function follow(Media $media, int $progress): void
    {
        $this->following[] = ['media' => $media, 'progress' => $progress];
    }

    public function showFollowing(): void
    {
        echo "Sedang diikuti {$this->name}" . PHP_EOL;
        foreach ($this->following as $item) {
            $media = $item['media'];
            echo "- " . $media->getTitle() . " : " . $media->unit() . " " . $item['progress'] . PHP_EOL;
        }
    }
}