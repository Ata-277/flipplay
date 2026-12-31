// Fungsi bersama halaman FlipPlay
const ANILIST = "https://graphql.anilist.co", TVMAZE = "https://api.tvmaze.com";
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const typeLabel = { anime: "Anime", donghua: "Donghua", c_drama: "C-drama", k_drama: "K-drama" };
// Dunia yang sedang dibuka (diatur theme.js). Semua halaman hanya menampilkan tipe ini
const world = document.documentElement.dataset.dunia, isAni = !world.endsWith("_drama"), country = { anime: "JP", donghua: "CN" }[world];
const worldName = isAni ? typeLabel[world].toLowerCase() : typeLabel[world];
const homeOf = (w) => (w === "anime" ? "anime.html" : `beranda.html?dunia=${w}`);

const esc = (t) => String(t ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const stripTags = (t) => String(t ?? "").replace(/<[^>]*>/g, " ").replace(/~!.*?!~/gs, "[spoiler disembunyikan]").replace(/__|\*\*/g, "").replace(/\s+/g, " ").trim();
const jam = (sec) => new Date(sec * 1000).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });
const DAY = 86400, weekStart = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
const today = Math.floor(Date.now() / 864e5); // nomor hari: pilihan gambar sama sepanjang hari, jadi tidak diunduh ulang

// Jawaban API disimpan supaya pindah halaman tidak menunggu lagi. Kalau server gagal, data lama tetap dipakai
const CACHE_MS = 10 * 60 * 1000;
const cached = async (store, key, keep, get) => {
  let hit = null;
  try { hit = JSON.parse(store.getItem(key)); } catch {}
  if (hit && Date.now() - hit.at < keep) return hit.data;
  try {
    const data = await get();
    try { store.setItem(key, JSON.stringify({ at: Date.now(), data })); } catch {} // penuh: lanjut tanpa cache
    return data;
  } catch (e) {
    if (hit) return hit.data;
    throw e;
  }
};

// Gambar latar CSS tidak punya loading="lazy", jadi diunduh saat jaraknya tinggal 600px dari layar. Alamatnya di data-bg
const bgSoon = new IntersectionObserver((list) => list.forEach(({ isIntersecting, target }) => {
  if (!isIntersecting) return;
  bgSoon.unobserve(target); target.style.backgroundImage = target.dataset.bg;
}), { rootMargin: "600px" });

// ---------- AniList: anime dan donghua ----------
const gql = (query, variables = {}) => cached(sessionStorage, "anilist:" + JSON.stringify([query, variables]), CACHE_MS, async () => {
  const res = await fetch(ANILIST, {
    method: "POST", signal: AbortSignal.timeout(10000),
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({ query, variables }),
  });
  const json = await res.json();
  if (!res.ok || json.errors) throw new Error(json.errors?.[0]?.message || `status ${res.status}`);
  return json.data;
});
const ANI_COUNTRY = { anime: "JP", donghua: "CN" };
const aniType = (m) => Object.keys(ANI_COUNTRY).find((t) => ANI_COUNTRY[t] === m.countryOfOrigin); // negara lain: tidak masuk dunia mana pun
const aniTitle = (m) => m.title.english || m.title.romaji;

// ---------- TVMaze: K-drama dan C-drama (gratis, tanpa API key) ----------
const LANG_TYPE = { Korean: "k_drama", Chinese: "c_drama" };
// Drama populer. Poster, adegan, dan pemainnya diambil dari TVMaze saat dibutuhkan
const DRAMAS = [
  [67633, "Queen of Tears", "k_drama", "Drama,Romance"], [42756, "Crash Landing on You", "k_drama", "Drama,Comedy,Romance"], [16150, "Guardian: The Lonely and Great God", "k_drama", "Drama,Fantasy,Romance"],
  [74399, "When Life Gives You Tangerines", "k_drama", "Drama,Romance"], [75084, "Lovely Runner", "k_drama", "Comedy,Fantasy,Romance"], [62357, "Extraordinary Attorney Woo", "k_drama", "Drama,Legal"],
  [65502, "The Glory", "k_drama", "Drama,Thriller,Mystery"], [64111, "Moving", "k_drama", "Drama,Action,Fantasy"], [56464, "Hometown Cha-Cha-Cha", "k_drama", "Drama,Romance"],
  [59755, "Business Proposal", "k_drama", "Drama,Comedy,Romance"], [59683, "Twenty-Five Twenty-One", "k_drama", "Drama,Fantasy,Romance"], [43687, "Squid Game", "k_drama", "Drama,Thriller,Mystery"],
  [69342, "Hidden Love", "c_drama", "Comedy,Romance"], [42806, "The Untamed", "c_drama", "Drama,Romance,Mystery"], [63443, "Love Between Fairy and Devil", "c_drama", "Drama,Fantasy,History"],
  [59985, "Reset", "c_drama", "Drama,Science-Fiction,Thriller"], [69260, "When I Fly Towards You", "c_drama", "Comedy,Romance"], [65038, "Three-Body", "c_drama", "Drama,Science-Fiction"],
  [56466, "You Are My Glory", "c_drama", "Comedy,Family,Romance"], [20388, "Love O2O", "c_drama", "Drama,Comedy,Romance"], [38724, "The King's Avatar", "c_drama", "Action,Adventure,Fantasy"],
  [37853, "Meteor Garden", "c_drama", "Drama,Comedy,Romance"], [45302, "Joy of Life", "c_drama", "Drama,History"], [49752, "Go Ahead", "c_drama", "Drama,Comedy,Romance"],
].map(([id, title, type, genres]) => ({ id, title, type, genres: genres.split(",") }));
// 10 adegan per negara: [id drama, gambar ke berapa]. Dipilih yang lebar dan bersih dari tulisan
const SCENES = {
  k_drama: [[42756, 0], [16150, 0], [74399, 0], [65502, 0], [56464, 0], [62357, 3], [36183, 0], [64352, 0], [52656, 0], [42529, 0]],
  c_drama: [[59985, 0], [56466, 0], [45302, 0], [61681, 0], [41984, 0], [48848, 1], [39559, 0], [38445, 0], [42995, 0], [68812, 0]],
};

// TVMaze membatasi 20 permintaan per 10 detik, jadi sisanya antre
const tvTimes = [];
const tvFetch = async (path) => {
  for (;;) {
    const now = Date.now();
    while (tvTimes[0] < now - 10000) tvTimes.shift();
    if (tvTimes.length < 18) break;
    await new Promise((r) => setTimeout(r, tvTimes[0] + 10050 - now));
  }
  tvTimes.push(Date.now());
  const res = await fetch(TVMAZE + path, { signal: AbortSignal.timeout(10000) });
  if (!res.ok) throw new Error(res.status === 429 ? "Too Many Requests" : `status ${res.status}`);
  return res.json();
};
const tvShape = (s) => {
  const more = s._embedded ?? {}, wide = (more.images ?? []).filter((i) => i.type === "background");
  return {
    id: s.id, title: s.name, year: s.premiered?.slice(0, 4), type: LANG_TYPE[s.language], url: s.url, genres: s.genres ?? [], score: s.rating?.average, weight: s.weight ?? 0,
    eps: (more.seasons ?? []).reduce((n, x) => n + (x.episodeOrder || 0), 0) || null,
    img: s.image?.medium, stills: wide.map((i) => i.resolutions.original.url),
    cast: (more.cast ?? []).filter((c) => c.person.image).slice(0, 8).map((c) => ({ id: c.person.id, name: c.person.name, img: c.person.image.medium, born: c.person.birthday, as: c.character.name })),
  };
};
const shows = new Map(); // satu drama cukup diminta sekali per halaman
const tvShow = (id) => shows.get(id) ?? shows.set(id, cached(localStorage, "drama2:" + id, 7 * DAY * 1000, async () =>
  tvShape(await tvFetch(`/shows/${id}?embed[]=images&embed[]=cast&embed[]=seasons`)))).get(id);
const tvShows = async (ids) => { // yang gagal dilewati. Kalau gagal semua, beri tahu
  const all = await Promise.allSettled(ids.map(tvShow)), ok = all.filter((r) => r.status === "fulfilled").map((r) => r.value);
  if (ids.length && !ok.length) throw all[0].reason;
  return ok;
};
const tvSearch = (q) => cached(sessionStorage, "tvmaze:q:" + q, CACHE_MS, async () =>
  (await tvFetch("/search/shows?q=" + encodeURIComponent(q))).map((x) => x.show).filter((s) => LANG_TYPE[s.language] && s.type === "Scripted").map(tvShape));

// Drama dunia ini yang tayang di satu tanggal: TV dan streaming di negaranya, plus streaming global
const dramaDay = (date) => cached(sessionStorage, `tvmaze:d:${world}:${date}`, CACHE_MS, async () => {
  const c = world === "c_drama" ? "CN" : "KR", paths = [`/schedule?country=${c}&date=${date}`, `/schedule/web?country=${c}&date=${date}`, `/schedule/web?country=&date=${date}`];
  const all = await Promise.allSettled(paths.map(tvFetch));
  if (all.every((r) => r.status === "rejected")) throw all[0].reason;
  const slots = new Map();
  for (const e of all.flatMap((r) => r.value ?? [])) {
    const s = e.show ?? e._embedded?.show;
    if (!s || s.type !== "Scripted" || LANG_TYPE[s.language] !== world || !e.number) continue;
    const key = s.id + e.airstamp, slot = slots.get(key) ?? { at: Date.parse(e.airstamp) / 1000, timed: !!e.airtime, from: e.number, to: e.number, ...tvShape(s), stills: undefined, cast: undefined };
    slots.set(key, { ...slot, from: Math.min(slot.from, e.number), to: Math.max(slot.to, e.number) });
  }
  return [...slots.values()];
});
const epsText = (x) => (x.from === x.to ? `Episode ${x.to}` : `Episode ${x.from} sampai ${x.to}`);

const errorText = (e) => String(e?.message).includes("Too Many")
  ? "Data dari TVMaze atau AniList sedang dibatasi. Tunggu 1 menit, lalu muat ulang halaman."
  : "Data gagal dimuat. Cek koneksi internetmu, lalu muat ulang halaman.";

// ---------- Query AniList yang dipakai lebih dari satu halaman (sama persis, jadi cache-nya terpakai) ----------
const SCHEDULE_QUERY = `query($p:Int,$a:Int,$b:Int){ Page(page:$p, perPage:50){ pageInfo{hasNextPage}
      airingSchedules(airingAt_greater:$a, airingAt_lesser:$b, sort:TIME){ airingAt episode
        media{ siteUrl isAdult popularity episodes title{romaji english} coverImage{large} format countryOfOrigin } } } }`;
// Satu bentuk untuk jadwal dari AniList dan TVMaze
const animeSlots = (d) => d.Page.airingSchedules.filter((x) => !x.media.isAdult && aniType(x.media)).map((x) => ({
  at: x.airingAt, timed: true, from: x.episode, to: x.episode, eps: x.media.episodes, title: aniTitle(x.media), type: aniType(x.media),
  img: x.media.coverImage?.large, url: x.media.siteUrl, popular: x.media.popularity }));

// Adegan ke-nth dari satu tipe. Urutannya bergeser tiap hari
const sceneShow = async (type, nth) => { const [id, n] = SCENES[type][(today + nth) % SCENES[type].length], s = await tvShow(id); return { ...s, src: s.stills[n] }; };
// Satu pilihan utama (Rekomendasi dan Cari): adegannya besar, judulnya di posisi sub. Tanpa adegan yang bersih dari tulisan, pakai posternya
const cleanStill = (s) => { const hit = Object.values(SCENES).flat().find(([id]) => id === s.id); return hit && s.stills?.[hit[1]]; };
// Kartu hasil Cari dan Rekomendasi. id: nomor judulnya di library FlipPlay. Kalau ada, kliknya ke detail di sini, bukan ke situs luar
const resultLink = (x, id) => (id ? `href="koleksi.html#judul-${id}"` : `href="${esc(x.url)}" target="_blank" rel="noopener"`);
const resultCard = (x, info, id) => `<a class="poster fresh" ${resultLink(x, id)}>
  <img src="${esc(x.img)}" alt="" loading="lazy" decoding="async"><h3>${esc(x.title)}</h3><p>${esc([typeLabel[x.type], info].filter(Boolean).join(", "))}</p>${id ? '<p class="own">Bisa masuk rak</p>' : ""}</a>`;
const OUTSIDE = "Judul yang belum ada di FlipPlay dibuka di TVMaze atau AniList.";
const pickCard = (x, line, id) => `<a class="pick fresh${x.wide ? "" : " flat"}" ${resultLink(x, id)}${x.wide ? ` style="background-image:url('${esc(x.wide)}')"` : ""}>
  ${x.wide ? "" : `<img src="${esc(x.img)}" alt="">`}<span><span class="asli">${esc(line)}</span><b class="sub">${esc(x.title)}</b><span class="inf">${esc([typeLabel[x.type], x.info].filter(Boolean).join(", "))}</span></span></a>`;
// Lima drama untuk foto pemain di Beranda, ganti tiap hari
const faceShows = () => { const l = DRAMAS.filter((d) => d.type === world); return tvShows(l.map((_, i) => l[(today + i) % l.length].id).slice(0, 5)); };

// Tombol "/" langsung ke kotak cari di halaman ini
document.addEventListener("keydown", (e) => {
  if (e.key !== "/" || e.ctrlKey || e.metaKey || e.altKey || e.target.closest("input,textarea,select") || document.querySelector("dialog[open]")) return;
  const box = [...document.querySelectorAll("input[type=search]")].find((x) => x.checkVisibility());
  if (box) { e.preventDefault(); box.focus(); }
});

// Gambar lebar anime atau donghua yang lagi rame. Disimpan sehari supaya jatah AniList (30 per menit) tidak habis
const bannerJobs = {};
const banners = (w) => (bannerJobs[w] ??= cached(localStorage, "banner:" + w, DAY * 1000, async () =>
  (await gql(`query($c:CountryCode){ Page(perPage:30){ media(type:ANIME, countryOfOrigin:$c, sort:TRENDING_DESC, isAdult:false){ title{romaji english} bannerImage } } }`, { c: ANI_COUNTRY[w] }))
    .Page.media.filter((m) => m.bannerImage).slice(0, 12).map((m) => ({ src: m.bannerImage, title: aniTitle(m) }))));

// Nama dunia di teks halaman, dan menu untuk pindah dunia
document.querySelectorAll(".dn").forEach((el) => { el.textContent = worldName; });
if (!document.querySelector(".admin,.gerbang")) {
  document.querySelectorAll('a[href="index.html"]').forEach((a) => { a.href = homeOf(world); });
  if (isAni) document.querySelectorAll('a[href="dunia.html"]').forEach((a) => { a.textContent = "Karakter"; });
  if (!document.querySelector(".auth")) {
    const file = location.pathname.split("/").pop(), li = document.createElement("li");
    const to = (w) => (["anime.html", "beranda.html"].includes(file) ? homeOf(w) : `${file}?dunia=${w}`);
    li.innerHTML = `<details class="ganti"><summary aria-label="Dunia ${typeLabel[world]}, ganti dunia">${typeLabel[world]}</summary><div>${Object.keys(typeLabel).map((w) => `<a href="${to(w)}"${w === world ? ' aria-current="true"' : ""}>${typeLabel[w]}</a>`).join("")}</div></details>`;
    document.getElementById("menu").prepend(li);
    const box = li.firstChild;
    document.addEventListener("click", (e) => { if (!box.contains(e.target)) box.open = false; });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && box.open) { box.open = false; box.firstChild.focus(); } });
  }
}

// Menu mobile
const btn = document.getElementById("menu-btn"), menu = document.getElementById("menu");
if (btn && menu) {
  const setMenu = (o) => { menu.classList.toggle("open", o); btn.setAttribute("aria-expanded", o); btn.textContent = o ? "Tutup" : "Menu"; };
  btn.addEventListener("click", () => setMenu(btn.getAttribute("aria-expanded") !== "true"));
  menu.addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });
}
