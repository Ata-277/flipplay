// Cari: drama dari TVMaze, anime dan donghua dari AniList
const PER_PAGE = 30;

// Urutan dan suasana terpisah, jadi bisa digabung. ani: filter untuk AniList, drama: genre di TVMaze
const SORTS = { popular: "POPULARITY_DESC", trending: "TRENDING_DESC", score: "SCORE_DESC" };
const auras = {
  all:      {},
  romance:  { ani: { genres: ["Romance"] }, drama: ["Romance"] },
  comedy:   { ani: { genres: ["Comedy"] }, drama: ["Comedy"] },
  thriller: { ani: { genres: ["Thriller", "Mystery"] }, drama: ["Thriller", "Mystery", "Crime"] },
  fantasy:  { ani: { genres: ["Fantasy"] }, drama: ["Fantasy", "Science-Fiction"] },
  binge:    { ani: { epsMin: 23 } },
};

const QUERY = `
query ($page:Int, $perPage:Int, $sort:[MediaSort], $search:String, $genres:[String], $epsMin:Int, $country:CountryCode) {
  Page(page:$page, perPage:$perPage) {
    pageInfo { hasNextPage }
    media(type:ANIME, isAdult:false, sort:$sort, search:$search, genre_in:$genres, episodes_greater:$epsMin, countryOfOrigin:$country) {
      siteUrl title { romaji english } bannerImage coverImage { large } averageScore episodes countryOfOrigin nextAiringEpisode { episode }
    }
  }
}`;

// Elemen DOM
const $ = (id) => document.getElementById(id);
const searchInput = $("search-input"), grid = $("anime-grid"), loadingMessage = $("loading-message"), errorBox = $("error-box");
const emptyMessage = $("empty-message"), resultInfo = $("result-info"), loadMoreBtn = $("load-more");
const auraButtons = document.querySelectorAll(".aura-btn");

// State
// Pilihan disimpan di alamat (?q=&urut=&suasana=), jadi tidak hilang saat di-refresh atau dibagikan
const from = new URLSearchParams(location.search);
let activeAura = auras[from.get("suasana")] ? from.get("suasana") : "all", sortBy = SORTS[from.get("urut")] ? from.get("urut") : "popular";
let keyword = from.get("q") ?? "";
let own = new Map(); const library = inLibrary().then((ids) => (own = ids));
let page = 0, hasNext = true, shown = 0, busy = false, searchTimer;
let requestId = 0; // abaikan jawaban lama kalau pilihan sudah berubah

const createCard = (x) => resultCard(x, [x.eps && `${x.eps} episode`, x.score && `★\u00a0${x.score.toFixed(1)}`].filter(Boolean).join(", "), own.get(titleKey(x.type, x.title)));

const animeCard = (m) => ({ title: aniTitle(m), type: aniType(m), url: m.siteUrl, wide: m.bannerImage, img: m.coverImage?.large, eps: m.episodes ?? (m.nextAiringEpisode ? m.nextAiringEpisode.episode - 1 : null), score: m.averageScore && m.averageScore / 10 });
const loadAnime = async (vars) => {
  const { Page } = await gql(QUERY, { page: page + 1, perPage: PER_PAGE, ...vars, country });
  return { list: Page.media.map(animeCard), more: Page.pageInfo.hasNextPage };
};

// Drama: hasil pencarian TVMaze, atau dari daftar drama populer.
const loadDrama = async () => {
  const byScore = (list) => (sortBy === "score" ? list.sort((a, b) => (b.score ?? 0) - (a.score ?? 0)) : list);
  if (keyword) return byScore((await tvSearch(keyword)).filter((s) => s.type === world));
  const genres = auras[activeAura].drama;
  const fit = DRAMAS.filter((d) => d.type === world && (!genres || d.genres.some((g) => genres.includes(g))));
  const list = (await tvShows(fit.map((d) => d.id))).filter((s) => activeAura !== "binge" || s.eps >= 24);
  return byScore(list.sort((a, b) => b.weight - a.weight));
};

// Ambil halaman berikutnya lalu tempel ke daftar. Drama hanya di halaman pertama
const loadNext = async () => {
  if (busy || !hasNext) return;
  busy = true;
  const myId = requestId, first = page === 0;
  loadingMessage.classList.remove("hidden"); errorBox.classList.add("hidden"); loadMoreBtn.classList.add("hidden");
  const vars = { ...auras[activeAura].ani, sort: [keyword && sortBy === "popular" ? "SEARCH_MATCH" : SORTS[sortBy]] }; if (keyword) vars.search = keyword;
  const [drama, anime] = await Promise.allSettled([first && !isAni ? loadDrama() : [], isAni ? loadAnime(vars) : { list: [], more: false }, library]);
  if (myId !== requestId) return; // pilihan sudah berubah
  busy = false; loadingMessage.classList.add("hidden");
  const failed = drama.reason ?? anime.reason, list = [...(drama.value ?? []), ...(anime.value?.list ?? [])];
  if (failed) { console.error("Gagal memuat:", failed); $("error-text").textContent = errorText(failed); errorBox.classList.remove("hidden"); }
  if (anime.status === "fulfilled") { page++; hasNext = anime.value.more; }
  shown += list.length;
  grid.insertAdjacentHTML("beforeend", list.map(createCard).join(""));
  resultInfo.textContent = shown ? `${shown} ${worldName}${keyword ? ` cocok dengan "${keyword}"` : ""}${hasNext ? ", masih ada lagi di bawah" : ""}. ${OUTSIDE}` : "";
  emptyMessage.classList.toggle("hidden", shown > 0 || !!failed);
  loadMoreBtn.classList.toggle("hidden", !hasNext || !!failed);
};

// Mulai dari awal setiap ganti suasana atau kata kunci
const reset = () => {
  requestId++; busy = false; page = 0; hasNext = true; shown = 0;
  grid.innerHTML = ""; resultInfo.textContent = ""; emptyMessage.classList.add("hidden");
  activeAura === "gacha" ? gacha() : loadNext();
};

// Pilihin satu: acak dari daftar drama, atau dari 1.000 anime dan 200 donghua terpopuler
const gacha = async () => {
  const myId = requestId; hasNext = false;
  loadingMessage.classList.remove("hidden"); errorBox.classList.add("hidden"); loadMoreBtn.classList.add("hidden");
  const any = (list) => list[Math.floor(Math.random() * list.length)];
  try {
    const x = !isAni ? await tvShow(any(DRAMAS.filter((d) => d.type === world)).id)
      : animeCard((await gql(QUERY, { page: Math.floor(Math.random() * (world === "donghua" ? 200 : 1000)) + 1, perPage: 1, sort: ["POPULARITY_DESC"], country })).Page.media[0]);
    if (myId !== requestId) return;
    grid.innerHTML = pickCard({ ...x, wide: x.wide ?? cleanStill(x), info: [x.eps && `${x.eps} episode`, x.score && `★\u00a0${x.score.toFixed(1)}`].filter(Boolean).join(", ") }, "Coba yang ini.", (await library, own.get(titleKey(x.type, x.title)))); resultInfo.textContent = 'Kurang cocok? Tekan "Pilihin satu" sekali lagi.';
  } catch (e) { if (myId === requestId) { $("error-text").textContent = errorText(e); errorBox.classList.remove("hidden"); } }
  if (myId === requestId) loadingMessage.classList.add("hidden");
};

const mark = () => {
  auraButtons.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.aura === activeAura)));
  $("sort").value = sortBy;
  const q = new URLSearchParams(Object.entries({ q: keyword, urut: sortBy, suasana: activeAura }).filter(([k, v]) => v && !["popular", "all", "gacha"].includes(v)));
  history.replaceState(null, "", location.pathname + (q.size ? `?${q}` : ""));
};

// ---------- EVENT HANDLING ----------
// 1. input: cari ke kedua sumber, ditunda 500ms supaya tidak spam request
searchInput.addEventListener("input", () => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(() => { keyword = searchInput.value.trim(); activeAura = "all"; mark(); reset(); }, 500);
});
// 2. click: tombol suasana (menghapus kata kunci)
auraButtons.forEach((b) => b.addEventListener("click", () => { activeAura = b.dataset.aura; keyword = searchInput.value = ""; mark(); reset(); }));
$("sort").addEventListener("change", () => { sortBy = $("sort").value; if (activeAura === "gacha") activeAura = "all"; mark(); reset(); });
$("clear").addEventListener("click", () => { activeAura = "all"; sortBy = "popular"; keyword = searchInput.value = ""; mark(); reset(); searchInput.focus(); });
// 3. click: coba lagi dan muat lebih banyak
$("retry-btn").addEventListener("click", reset);
loadMoreBtn.addEventListener("click", loadNext);
// 4. scroll: dua halaman pertama dimuat otomatis, sisanya lewat tombol supaya footer bisa dicapai
new IntersectionObserver((entries) => { if (entries[0].isIntersecting && page > 0 && page < 2 && activeAura !== "gacha" && errorBox.classList.contains("hidden")) loadNext(); }, { rootMargin: "600px" }).observe($("sentinel"));

searchInput.value = keyword; mark(); reset();
