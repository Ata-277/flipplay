// Gambar bergantian: kategori di halaman depan dan lanjut nonton di Beranda. Dimuat setelah common.js.
// Tiap bagian punya 10 slide. Yang diunduh cuma slide yang tampil dan satu slide berikutnya, jadi halaman tetap ringan.

// Teks banner kategori di Beranda
const CAPTIONS = {
  k_drama: ["Baru episode dua, udah nangis.", "Payungnya cuma satu, pasti sengaja.", "CEO-nya galak, tapi cuma di awal.", "Makan ramyeon malam-malam itu kode.", "Second lead-nya kasihan banget.", "Enam belas episode kok cepat banget.", "Ibu mertuanya bikin emosi.", "Lagunya langsung masuk playlist.", "Kecelakaan, terus hilang ingatan.", "Habis ini pasti ada flashback."],
  c_drama: ["Empat puluh episode? Gas.", "Bajunya cantik semua.", "Tatap-tatapan doang, udah satu episode.", "Sekolah bareng, nikahnya episode terakhir.", "Siapa yang ngeracunin selirnya?", "Dia nyamar jadi cowok, nggak ada yang sadar.", "Jatuh dari tebing, pasti selamat.", "Kakaknya galak, tapi sayang.", "Gombalnya halus banget.", "Keluarnya dua episode sekaligus."],
  donghua: ["Minggu depan masih lama.", "Naik tingkat lagi, musuhnya nambah.", "Terbang pakai pedang, biar cepat.", "Gurunya ternyata paling kuat.", "Gerakannya mulus banget.", "Baru datang, udah ditantang duel.", "Pilnya satu, yang rebutan sekampung.", "Ngakunya lemah, sekali pukul menang.", "Episodenya pendek, kurang terus.", "Masuk ke foto, ubah masa lalu."],
  anime: ["Season duanya kapan?", "Opening-nya nggak pernah di-skip.", "Makanannya kelihatan enak banget.", "Duduknya pasti dekat jendela.", "Flashback dulu sebelum menang.", "Episode pantai, santai sebentar.", "Baru sayang tokohnya, malah pergi.", "Dua belas episode itu kurang.", "Musuhnya punya alasan sedih.", "Festival sekolah, pasti ada yang nyatain cinta."],
};

let paused = calm; // pengguna yang meminta sedikit gerakan mulai dalam keadaan jeda
// slides: daftar fungsi yang mengembalikan { src, ... }. Slide yang gambarnya gagal dilewati
const slideshow = (el, slides, { every = 7000, late = 0, onShow } = {}) => {
  let at = -1, turn = 0, seen = false, timer;
  const load = async (i) => { const s = await slides[i](), img = new Image(); img.src = s.src; await img.decode(); return s; };
  const show = async (i, tries = 0) => {
    const mine = ++turn, n = slides.length;
    let s; try { s = await load(i); } catch { return mine === turn && tries < n - 1 ? show((i + 1) % n, tries + 1) : undefined; }
    if (mine !== turn) return;
    const first = at < 0; at = i;
    const layer = document.createElement("div"), old = [...el.children];
    layer.className = "slide"; layer.style.backgroundImage = `url("${s.src}")`;
    el.append(layer); layer.offsetWidth; layer.classList.add("on");
    old.forEach((o) => o.classList.add("out")); setTimeout(() => old.forEach((o) => o.remove()), calm ? 0 : 800);
    // Dihitung sejak gambarnya tampil. Slide pertama kategori tetap ikut jadwal giliran
    if (!first || !late) { clearTimeout(timer); timer = setTimeout(tick, every); }
    onShow?.(s, i);
    // Slide berikutnya diambil belakangan, supaya jatah permintaan TVMaze dipakai gambar pertama dulu
    setTimeout(() => { if (mine === turn && !paused) load((i + 1) % n).catch(() => {}); }, 2500);
  };
  const tick = () => { if (seen && !paused && !document.hidden) show((at + 1) % slides.length); timer = setTimeout(tick, every); };
  new IntersectionObserver((entries) => {
    seen = entries.at(-1).isIntersecting;
    if (seen && !timer) { show(0); timer = setTimeout(tick, every + late); }
  }, { rootMargin: "200px" }).observe(el);
  return show;
};

// Gambar ke-nth untuk satu dunia: adegan drama dari TVMaze, atau banner dari AniList
const scene = (type, nth) => async () => { const s = type.endsWith("_drama") ? await sceneShow(type, nth) : await banners(type).then((l) => l[nth % l.length]); if (!s?.src) throw new Error("adegan tidak ada"); return s; };
