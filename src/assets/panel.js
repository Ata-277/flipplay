// Alat bersama Koleksi, Admin, dan Beranda. Dimuat setelah auth.js.
const $ = (id) => document.getElementById(id);
const auraLabel = { energy: "Seru", melancholy: "Bikin nangis", binge: "Maraton", isekai: "Dunia lain" };

// Popover: tampil di atas dialog yang sedang terbuka. undo: fungsi untuk tombol Urungkan
let toastTimer;
const toast = (msg, bad = false, undo) => {
  const t = $("toast"); clearTimeout(toastTimer);
  t.popover = "manual"; if (t.matches(":popover-open")) t.hidePopover();
  t.textContent = msg; t.classList.toggle("bad", bad);
  const hide = () => { t.classList.remove("show"); toastTimer = setTimeout(() => t.hidePopover(), 350); };
  if (undo) { const b = document.createElement("button"); b.type = "button"; b.textContent = "Urungkan"; b.onclick = () => { hide(); undo(); }; t.append(b); }
  t.showPopover(); t.offsetWidth; t.classList.add("show");
  toastTimer = setTimeout(hide, undo ? 7000 : bad ? 6500 : 3200);
};

// Sampul: pakai cover_url dari API. Kalau kosong, cari berdasarkan judul dan tipenya: drama di TVMaze, anime dan donghua di AniList
// Hasilnya disimpan di browser per tipe, supaya judul yang sama di dunia lain tidak tertukar gambarnya
let coverCache = new Map();
try { coverCache = new Map(JSON.parse(localStorage.getItem("covers2") ?? "[]")); localStorage.removeItem("covers"); } catch {}
const fillCovers = async () => {
  document.querySelectorAll(".cover[data-bg]").forEach((e) => { if (!e.style.backgroundImage) bgSoon.observe(e); });
  const els = [...document.querySelectorAll(".cover[data-title]:not([data-done])")], keyOf = (e) => `${e.dataset.type}:${e.dataset.title}`;
  const paint = () => els.forEach((e) => { const url = coverCache.get(keyOf(e)); if (url === undefined || e.dataset.done) return;
    if (url) { e.dataset.bg = `url(${JSON.stringify(url)})`; bgSoon.observe(e); e.classList.add("has-art"); } e.dataset.done = 1; });
  paint();
  const need = [...new Map(els.map((e) => [keyOf(e), { key: keyOf(e), title: e.dataset.title, type: e.dataset.type }])).values()].filter((x) => !coverCache.has(x.key));
  const drama = need.filter((x) => x.type.endsWith("_drama")), anime = need.filter((x) => !x.type.endsWith("_drama"));
  const save = (x, url) => { coverCache.set(x.key, url || ""); try { localStorage.setItem("covers2", JSON.stringify([...coverCache])); } catch {} };
  const jobs = drama.map(async (x) => save(x, (await tvFetch("/search/shows?q=" + encodeURIComponent(x.title))).map((r) => r.show).find((s) => LANG_TYPE[s.language] === x.type)?.image?.original));
  // Page, bukan Media: satu judul yang tidak ada di AniList tidak menggagalkan judul lain
  if (anime.length) jobs.push(gql("{" + anime.map((x, i) => `t${i}: Page(perPage:1){ media(search: ${JSON.stringify(x.title)}, type: ANIME, countryOfOrigin: ${ANI_COUNTRY[x.type]}, sort: POPULARITY_DESC){ coverImage{ large } } }`).join(" ") + "}")
    .then((d) => anime.forEach((x, i) => save(x, d[`t${i}`]?.media[0]?.coverImage.large))));
  jobs.forEach((job) => job.then(paint, (e) => console.warn("Sampul gagal dimuat:", e))); // yang gagal dicoba lagi saat halaman dibuka berikutnya
};
// bar: sertakan batang episode. Isinya diatur soak() dari progres di rak
const coverEl = (m, bar = false) => `<div class="cover"${bar ? ` data-id="${m.id}"` : ""}${m.cover_url ? ` data-bg="${esc(`url(${JSON.stringify(m.cover_url)})`)}"` : ` data-title="${esc(m.title)}" data-type="${m.type}"`}>${
  bar ? `<span class="eps${m.total > 60 ? " long" : ""}" style="--n:${m.total}" hidden></span>` : ""}</div>`;
const soak = (shelf) => {
  const pct = new Map((shelf ?? []).map((m) => [m.id, m.collection.progress / m.total * 100]));
  document.querySelectorAll(".cover[data-id]").forEach((c) => {
    const bar = c.querySelector(".eps"), p = pct.get(+c.dataset.id);
    bar.hidden = p === undefined; bar.style.setProperty("--p", `${p ?? 0}%`);
  });
};

// Dialog tertutup lewat tombol Tutup atau klik di luar. Klik di luar tidak membuang isian yang belum disimpan
const closeDialogs = () => document.querySelectorAll("dialog[open]").forEach((d) => d.close());
document.querySelectorAll("dialog").forEach((d) => {
  d.addEventListener("click", (e) => { if (e.target.closest("[data-close]") || (e.target === d && !d.querySelector("form")?.dataset.dirty)) d.close(); });
});
