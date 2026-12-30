// Fungsi bersama halaman FlipPlay
const ANILIST = "https://graphql.anilist.co";
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

const esc = (t) => String(t ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const stripTags = (t) => String(t ?? "").replace(/<[^>]*>/g, " ").replace(/~!.*?!~/gs, "[spoiler disembunyikan]").replace(/__|\*\*/g, "").replace(/\s+/g, " ").trim();

// Kirim query GraphQL ke AniList (batas 10 detik). Jawaban disimpan 10 menit supaya pindah halaman tidak menunggu lagi.
const CACHE_MS = 10 * 60 * 1000;
const gql = async (query, variables = {}) => {
  const key = "anilist:" + JSON.stringify([query, variables]);
  let hit = null;
  try { hit = JSON.parse(sessionStorage.getItem(key)); } catch {}
  if (hit && Date.now() - hit.at < CACHE_MS) return hit.data;

  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 10000);
  try {
    const res = await fetch(ANILIST, {
      method: "POST", signal: ctrl.signal,
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ query, variables }),
    }).finally(() => clearTimeout(timer));
    const json = await res.json();
    if (!res.ok || json.errors) throw new Error(json.errors?.[0]?.message || `status ${res.status}`);
    try { sessionStorage.setItem(key, JSON.stringify({ at: Date.now(), data: json.data })); } catch {} // penuh: lanjut tanpa cache
    return json.data;
  } catch (e) {
    if (hit) return hit.data; // AniList sibuk atau offline: pakai data lama
    throw e;
  }
};

const errorText = (e) => String(e?.message).includes("Too Many")
  ? "Kebanyakan request, AniList minta istirahat. Tunggu 1 menit lalu refresh."
  : "Yamete! Data gagal dimuat. Cek koneksi internet, lalu refresh.";

// Warna = progres. Gambar mulai hitam-putih, lalu bagian bawahnya berwarna setinggi persennya (--p).
// Tepi tintanya dibuat dari id, jadi tiap gambar beda dan tidak berubah saat halaman dibuka lagi.
const inkLevel = (pct) => (pct <= 0 ? -8 : pct >= 100 ? 108 : pct) + "%";
const inkEdge = (seed) => {
  let n = ((seed + 1) * 7919 * 48271) % 2147483647;
  const rnd = () => (n = (n * 16807) % 2147483647) / 2147483647;
  const y = () => `calc(100% - var(--p) + ${((rnd() - 0.5) * 3 - (rnd() > 0.8 ? 4 : 0)).toFixed(1)}%)`;
  const pts = ["0 0", "100% 0", `100% ${y()}`];
  for (let x = 97; x > 2; x -= 3 + rnd() * 6) pts.push(`${x.toFixed(1)}% ${y()}`);
  return `polygon(${pts.join(",")},0 ${y()})`;
};
const inkStyle = (pct, seed) => `--p:${inkLevel(pct)};--edge:${inkEdge(seed)}`;
const inkImg = (url, pct, seed) => { const img = `src="${esc(url)}" alt="" loading="lazy" decoding="async"`;
  return `<span class="inked" style="${inkStyle(pct, seed)}"><img ${img}><img class="mono" ${img}></span>`; };

// Dipakai Beranda dan halaman aslinya. Query-nya sama persis, jadi jawaban di cache bisa dipakai bergantian
const SCHEDULE_QUERY = `query($p:Int,$a:Int,$b:Int){ Page(page:$p, perPage:50){ pageInfo{hasNextPage}
      airingSchedules(airingAt_greater:$a, airingAt_lesser:$b, sort:TIME){ airingAt episode
        media{ siteUrl isAdult popularity episodes title{romaji english} coverImage{large color} bannerImage format countryOfOrigin } } } }`;
const weekStart = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
const BIRTHDAY_FIELDS = `id name{full native} image{large} favourites gender age dateOfBirth{month day}
      media(perPage:6, sort:POPULARITY_DESC){ nodes{ siteUrl title{romaji english} coverImage{medium} } }`;
const BIRTHDAY_QUERY = `{ Page(perPage:12){ characters(isBirthday:true, sort:FAVOURITES_DESC){ ${BIRTHDAY_FIELDS} } } }`;
const SOON_QUERY = `{ Page(perPage:50){ media(type:ANIME, status:NOT_YET_RELEASED, sort:POPULARITY_DESC, isAdult:false){
          id siteUrl title{romaji english} bannerImage coverImage{extraLarge} startDate{year month day} format studios(isMain:true){nodes{name}}
          nextAiringEpisode{airingAt} } } }`;
// Anime yang tanggal tayangnya sudah pasti, dari yang paling dekat. Warnanya mulai naik 30 hari sebelum tayang
const soonList = (d, max) => { const now = Date.now(), bulan = ["Jan","Feb","Mar","Apr","Mei","Jun","Jul","Agu","Sep","Okt","Nov","Des"];
  return d.Page.media.map((m) => ({ ...m, at: m.nextAiringEpisode ? m.nextAiringEpisode.airingAt * 1000
    : m.startDate.day ? new Date(m.startDate.year, m.startDate.month - 1, m.startDate.day).getTime() : null }))
    .filter((m) => m.at > now).sort((a, b) => a.at - b.at).slice(0, max).map((m) => {
      const days = Math.ceil((m.at - now) / 86400000), dt = new Date(m.at);
      return { id: m.id, url: m.siteUrl, days, pct: 100 - days / 0.3, title: m.title.english || m.title.romaji, img: m.bannerImage || m.coverImage?.extraLarge,
        info: `${dt.getDate()} ${bulan[dt.getMonth()]} ${dt.getFullYear()} · ${(m.format || "").replace("_", " ")}${m.studios.nodes[0] ? " · " + m.studios.nodes[0].name : ""}` };
    }); };

// Background ganti-ganti: mulai saat elemen hampir terlihat, berhenti saat keluar layar
const shuffle = (list) => [...list].sort(() => Math.random() - 0.5);
const rotateBg = (el, urls, delay, onShow) => {
  if (!el || !urls.length) return;
  let i = 0, timer, first = true;
  const show = () => {
    const url = urls[i++ % urls.length], img = new Image();
    const swap = () => { el.style.backgroundImage = `url('${url}')`; el.style.opacity = ""; onShow?.(url); };
    img.onload = () => {
      if (first) { first = false; return swap(); }
      el.style.opacity = 0; setTimeout(swap, 900);
    };
    img.src = url;
  };
  el.style.opacity = 0;
  new IntersectionObserver((entries) => {
    clearInterval(timer);
    if (!entries.at(-1).isIntersecting) return;
    if (first) show();
    if (!calm) timer = setInterval(show, delay);
  }, { rootMargin: "300px" }).observe(el);
};

// Banner terakhir dipakai lagi sebagai gambar pertama di halaman berikutnya, karena sudah ada di cache browser
const lastBannerFirst = (urls) => { const last = sessionStorage.getItem("banner"); return urls.includes(last) ? [last, ...urls.filter((u) => u !== last)] : urls; };
const keepBanner = (url) => sessionStorage.setItem("banner", url);

const rotateHero = async (el, delay = 7000) => {
  if (!el) return;
  try {
    const d = await gql(`{ Page(perPage:30){ media(type:ANIME, sort:TRENDING_DESC, isAdult:false){ bannerImage } } }`);
    rotateBg(el, lastBannerFirst(shuffle(d.Page.media.map((m) => m.bannerImage).filter(Boolean))), delay, keepBanner);
  } catch (e) { console.warn("Banner gagal:", e); }
};

// Menu mobile
const btn = document.getElementById("menu-btn"), menu = document.getElementById("menu");
if (btn && menu) {
  const setMenu = (o) => { menu.classList.toggle("open", o); btn.setAttribute("aria-expanded", o); btn.textContent = o ? "Tutup" : "Menu"; };
  btn.addEventListener("click", () => setMenu(btn.getAttribute("aria-expanded") !== "true"));
  menu.addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });
}
