<?php

declare(strict_types=1);

/*
 * Halaman Koleksi: backend PHP OOP yang sama dengan index.php, dirender ke HTML.
 * Jalankan dari folder src:  php -S localhost:8000   lalu buka http://localhost:8000/koleksi.php
 */

require __DIR__ . '/bootstrap.php';

use FlipPlay\Media\Media;

$library = seedLibrary();
$user = seedUser($library);

// Data dari form (request GET) diproses di server
$q = trim((string) ($_GET['q'] ?? ''));
$aura = (string) ($_GET['aura'] ?? '');
$type = (string) ($_GET['type'] ?? '');

$items = $q !== '' ? $library->search($q) : $library->all();
if (in_array($aura, Media::AURAS, true)) {
    $items = array_values(array_filter($items, fn(Media $m): bool => $m->getAura() === $aura));
}
$types = array_values(array_unique(array_map(fn(Media $m): string => $m->type(), $library->all())));
if (in_array($type, $types, true)) {
    $items = array_values(array_filter($items, fn(Media $m): bool => $m->type() === $type));
}

$auraLabel = ['energy' => 'Mode shounen', 'melancholy' => 'Siap mewek', 'binge' => 'Maraton', 'isekai' => 'Isekai'];

function e(string|int|float $value): string
{
    return htmlspecialchars((string) $value, ENT_QUOTES, 'UTF-8');
}
?>
<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Koleksi <?= e($user->getName()) ?> | FlipPlay</title>
  <meta name="description" content="Koleksi dan watchlist pengguna FlipPlay, dirender oleh backend PHP OOP." />
  <link rel="icon" type="image/png" href="assets/favicon.png" />
  <meta name="theme-color" content="#14232b" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Anton&family=Noto+Serif+JP:wght@400;600&family=Spectral:ital,wght@0,400;0,600;1,400&display=swap" rel="stylesheet" />
  <link rel="stylesheet" href="assets/lama/theme.css" />
  <style>
    .shelf{list-style:none;display:grid;gap:18px}
    .shelf li{display:grid;grid-template-columns:72px 1fr minmax(200px,320px);gap:22px;align-items:center;padding-bottom:18px;border-bottom:1px solid rgba(20,35,43,.2)}
    .cover{width:72px;aspect-ratio:3/4;background:var(--ink-2) center/cover}
    .shelf h3{font-size:24px;line-height:1.05}
    .shelf p{font-size:14px;color:var(--muted)}
    .bar{height:8px;background:var(--fog);margin:8px 0 6px}
    .bar span{display:block;height:100%;background:var(--ink)}
    .status{font-family:var(--display);font-size:11px;letter-spacing:.18em;text-transform:uppercase}
    form.filters{display:grid;grid-template-columns:2fr 1fr 1fr auto;gap:14px;align-items:end;margin-bottom:28px}
    select{width:100%;padding:13px 14px;border:1px solid var(--ink);background:#fff;font:inherit;color:var(--ink)}
    .lib{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:22px}
    .lib article .cover{width:100%}
    .lib h3{font-size:21px;margin-top:10px;line-height:1.05}
    .lib .meta{font-family:var(--display);font-size:11px;letter-spacing:.18em;text-transform:uppercase;color:var(--muted);margin-top:4px}
    .lib .score{float:right;font-family:var(--display);font-size:13px}
    .stat{display:flex;gap:40px;flex-wrap:wrap;margin-top:26px}
    .stat b{display:block;font-family:var(--display);font-size:44px;font-weight:400;line-height:1;color:var(--frost)}
    .stat span{font-size:14px;color:var(--mist)}
    @media (max-width:760px){.shelf li{grid-template-columns:56px 1fr}.shelf li>div:last-child{grid-column:1/-1}.cover{width:56px}form.filters{grid-template-columns:1fr}}
  </style>
</head>
<body>
  <header class="site">
    <nav aria-label="Navigasi utama">
      <a href="index.html"><img src="assets/logo.png" alt="FlipPlay" height="44" style="height:44px;width:auto"></a>
      <button id="menu-btn" type="button" aria-expanded="false" aria-controls="menu">Menu</button>
      <ul id="menu" class="menu">
        <li><a href="index.html">Beranda</a></li>
        <li><a href="dunia.html">Dunia</a></li>
        <li><a href="galeri.html">Galeri</a></li>
        <li><a href="jurnal.html">Jurnal</a></li>
        <li><a href="vibegrid.html">Radar Otaku</a></li>
        <li><a href="koleksi.php" aria-current="page">Koleksi</a></li>
      </ul>
    </nav>
  </header>

  <main>
    <section class="page-hero">
      <div class="bg" id="hero-bg" aria-hidden="true"></div>
      <div class="vjp" lang="ja">私の本棚</div>
      <div class="wrap">
        <h1>Rak <?= e($user->getName()) ?></h1>
        <p>Watchlist dan bacaan yang sedang kamu ikuti. Halaman ini dirender oleh backend PHP OOP FlipPlay, bukan JavaScript.</p>
        <div class="stat">
          <div><b><?= count($user->collection()) ?></b><span>Sedang diikuti</span></div>
          <div><b><?= $library->count() ?></b><span>Judul di library</span></div>
          <div><b><?= count(array_filter($user->collection(), fn(array $i): bool => $user->status($i) === 'Tamat')) ?></b><span>Sudah tamat</span></div>
        </div>
      </div>
    </section>

    <section class="wrap sec" aria-labelledby="h-mine">
      <div class="sec-head"><h2 id="h-mine">Lanjutkan</h2><p>Progres tersimpan per episode, bab, atau volume.</p></div>
      <ul class="shelf">
        <?php foreach ($user->collection() as $item): ?>
          <?php $m = $item['media']; $pct = $user->percent($item); ?>
          <li>
            <div class="cover" data-title="<?= e($m->getTitle()) ?>"></div>
            <div>
              <h3><?= e($m->getTitle()) ?></h3>
              <p><?= e($m->type()) ?> · <?= e($m->getGenre()) ?></p>
            </div>
            <div>
              <span class="status"><?= e($user->status($item)) ?></span>
              <div class="bar" role="progressbar" aria-valuenow="<?= $pct ?>" aria-valuemin="0" aria-valuemax="100" aria-label="Progres <?= e($m->getTitle()) ?>"><span style="width:<?= $pct ?>%"></span></div>
              <p><?= $item['progress'] ?> dari <?= $m->total() ?> <?= e($m->unit()) ?> · <?= $pct ?>%</p>
            </div>
          </li>
        <?php endforeach; ?>
      </ul>
    </section>

    <section class="wrap sec" aria-labelledby="h-lib">
      <div class="sec-head"><h2 id="h-lib">Library FlipPlay</h2><p><?= count($items) ?> dari <?= $library->count() ?> judul.</p></div>
      <form class="filters" method="get" action="koleksi.php">
        <div><label for="q">Cari judul</label><input id="q" name="q" type="search" value="<?= e($q) ?>" placeholder="Contoh: frieren"></div>
        <div><label for="aura">Aura</label>
          <select id="aura" name="aura"><option value="">Semua</option>
            <?php foreach (Media::AURAS as $a): ?><option value="<?= $a ?>"<?= $a === $aura ? ' selected' : '' ?>><?= e($auraLabel[$a]) ?></option><?php endforeach; ?>
          </select></div>
        <div><label for="type">Tipe</label>
          <select id="type" name="type"><option value="">Semua</option>
            <?php foreach ($types as $t): ?><option<?= $t === $type ? ' selected' : '' ?>><?= e($t) ?></option><?php endforeach; ?>
          </select></div>
        <button class="btn solid" type="submit">Terapkan</button>
      </form>

      <?php if (count($items) === 0): ?>
        <p class="note">Gak ada judul yang cocok dengan "<?= e($q) ?>". <a href="koleksi.php">Reset filter</a></p>
      <?php else: ?>
        <div class="lib">
          <?php foreach ($items as $m): ?>
            <article>
              <div class="cover" data-title="<?= e($m->getTitle()) ?>" style="aspect-ratio:3/4"></div>
              <h3><span class="score">★ <?= e($m->getRating()) ?></span><?= e($m->getTitle()) ?></h3>
              <p class="meta"><?= e($m->type()) ?> · <?= $m->total() ?> <?= e($m->unit()) ?> · <?= e($auraLabel[$m->getAura()]) ?></p>
            </article>
          <?php endforeach; ?>
        </div>
      <?php endif; ?>
    </section>
  </main>

  <footer>
    <div class="wrap">
      <img src="assets/logo-light.png" alt="FlipPlay" style="height:34px;width:auto">
      <ul><li><a href="index.html">Beranda</a></li><li><a href="dunia.html">Dunia</a></li><li><a href="galeri.html">Galeri</a></li><li><a href="jurnal.html">Jurnal</a></li><li><a href="vibegrid.html">Radar Otaku</a></li></ul>
      <p>Dirender PHP <?= PHP_MAJOR_VERSION . '.' . PHP_MINOR_VERSION ?></p>
    </div>
  </footer>

  <script src="assets/lama/common.js"></script>
  <script>
    rotateHero(document.getElementById("hero-bg"));
    // Sampul diambil dari AniList berdasarkan judul yang dikirim server
    (async () => {
      const titles = [...new Set([...document.querySelectorAll("[data-title]")].map((el) => el.dataset.title))];
      if (!titles.length) return;
      const query = "{" + titles.map((t, i) => `t${i}: Media(search: ${JSON.stringify(t)}, sort: POPULARITY_DESC){ coverImage{ large } }`).join(" ") + "}";
      try {
        const d = await gql(query);
        titles.forEach((t, i) => {
          const url = d[`t${i}`]?.coverImage?.large;
          if (url) document.querySelectorAll(`[data-title="${CSS.escape(t)}"]`).forEach((el) => { el.style.backgroundImage = `url('${url}')`; });
        });
      } catch (e) { console.warn("Sampul gagal dimuat:", e); }
    })();
  </script>
</body>
</html>
