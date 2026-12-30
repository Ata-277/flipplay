<?php

declare(strict_types=1);

/*
 * Bootstrap bersama: autoload class + data awal FlipPlay.
 * Dipakai oleh index.php (simulasi terminal) dan koleksi.php (halaman web).
 */

// Autoload: FlipPlay\Media\Anime  ->  src/Media/Anime.php
spl_autoload_register(function (string $class): void {
    $prefix = 'FlipPlay\\';
    if (!str_starts_with($class, $prefix)) {
        return;
    }
    $file = __DIR__ . '/src/' . str_replace('\\', '/', substr($class, strlen($prefix))) . '.php';
    if (is_file($file)) {
        require $file;
    }
});

require_once __DIR__ . '/src/Support/helpers.php';

use FlipPlay\Account\User;
use FlipPlay\Library\Library;
use FlipPlay\Media\Anime;
use FlipPlay\Media\Drama;
use FlipPlay\Media\LightNovel;
use FlipPlay\Media\Manga;

function seedLibrary(): Library
{
    $library = new Library();
    $library->addMedia(
        (new Anime('Frieren: Beyond Journey\'s End', 'Fantasi', 'melancholy', 28))->rate(9.3),
        (new Anime('Jujutsu Kaisen', 'Aksi', 'energy', 47))->rate(8.6),
        (new Anime('One Piece', 'Petualangan', 'binge', 1100))->rate(8.9),
        (new Anime('Mushoku Tensei', 'Isekai', 'isekai', 48))->rate(8.4),
        (new Drama('Queen of Tears', 'Romansa', 'melancholy', 16, 'Korea'))->rate(8.7),
        (new Manga('Chainsaw Man', 'Aksi', 'energy', 190))->rate(8.8),
        (new Manga('Vinland Saga', 'Sejarah', 'melancholy', 210))->rate(9.0),
        (new LightNovel('Re:Zero', 'Isekai', 'isekai', 39))->rate(8.5),
    );
    return $library;
}

function seedUser(Library $library): User
{
    $user = new User('Alif');
    $user->follow($library->find('Jujutsu Kaisen'), 24);
    $user->follow($library->find('Chainsaw Man'), 190);
    $user->follow($library->find('Re:Zero'), 12);
    $user->follow($library->find('Frieren: Beyond Journey\'s End'), 0);
    return $user;
}
