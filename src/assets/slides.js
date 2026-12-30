// Gambar bergantian: hero di semua halaman, kategori dan lanjut nonton di Beranda. Dimuat setelah common.js.
// Tiap bagian punya 10 slide. Yang diunduh cuma slide yang tampil dan satu slide berikutnya, jadi halaman tetap ringan.

// [bahasa, baris asli, teks sub]. Tiap dunia memakai baris bahasanya sendiri
const LINES = {
  beranda: [
    ["ko", "몇 화까지 봤어?", "Udah sampai episode berapa?"], ["zh", "再看一集就睡。", "Satu episode lagi, terus tidur."], ["ja", "続きが気になる。", "Penasaran sama lanjutannya."],
    ["ko", "어디까지 봤더라?", "Kemarin sampai mana, ya?"], ["zh", "今晚追什么剧？", "Malam ini nonton apa?"], ["ja", "もう最終回？", "Lho, udah episode terakhir?"],
    ["ko", "스포하지 마!", "Jangan spoiler!"], ["zh", "等更新等得好苦。", "Capek nungguin episode baru."], ["ja", "一気見しちゃった。", "Kebablasan maraton."], ["ko", "다음 화 언제 나와?", "Episode berikutnya kapan keluar?"],
  ],
  dunia: [
    ["ko", "어, 저 배우 누구지?", "Eh, itu siapa yang main?"], ["zh", "他还演过什么？", "Dia pernah main di mana aja?"], ["ja", "この人、見たことある。", "Kayaknya pernah lihat orang ini."],
    ["ko", "연기 진짜 잘한다.", "Aktingnya bagus banget."], ["zh", "男主角叫什么名字？", "Cowok pemeran utamanya siapa?"], ["ja", "この声、誰だっけ？", "Suara ini siapa, ya?"],
    ["ko", "오늘 생일이래!", "Katanya hari ini ulang tahun!"], ["zh", "她的新剧是哪一部？", "Drama barunya yang mana?"], ["ja", "推しができました。", "Aku punya idola baru."], ["ko", "또 이 배우네!", "Dia lagi, dia lagi!"],
  ],
  galeri: [
    ["zh", "今晚几点播？", "Malam ini tayang jam berapa?"], ["ko", "오늘 몇 시에 해?", "Hari ini mulainya jam berapa?"], ["ja", "あと何分？", "Berapa menit lagi?"],
    ["zh", "今天更新了吗？", "Hari ini udah update belum?"], ["ko", "본방 사수!", "Harus nonton pas tayang!"], ["ja", "放送日、いつ？", "Tanggal tayangnya kapan?"],
    ["ko", "알람 맞춰 놨어.", "Alarmnya udah kupasang."], ["zh", "周末一起看吧。", "Akhir pekan nonton bareng, yuk."], ["ja", "今夜も楽しみ。", "Nggak sabar nunggu nanti malam."], ["ko", "빨리 집에 가자!", "Ayo cepat pulang!"],
  ],
  jurnal: [
    ["ko", "다음엔 뭐 볼까?", "Habis ini nonton apa?"], ["zh", "有什么好剧推荐？", "Ada tontonan bagus nggak?"], ["ja", "おすすめ、教えて。", "Kasih tahu rekomendasimu, dong."],
    ["ko", "이거 꼭 봐!", "Yang ini wajib ditonton!"], ["zh", "这部也很好看。", "Yang ini juga bagus."], ["ja", "似たやつ、ない？", "Ada yang mirip nggak?"],
    ["ko", "정주행할 거 찾는 중.", "Lagi cari bahan maraton."], ["zh", "信我，看第一集。", "Percaya deh, coba episode satu."], ["ja", "終わって寂しい。", "Udah tamat, jadi sepi."], ["ko", "뭐가 제일 재밌었어?", "Paling seru yang mana?"],
  ],
  vibegrid: [
    ["ja", "あれ、なんてタイトルだっけ？", "Judulnya apa ya, lupa."], ["ko", "그 드라마 제목이 뭐였지?", "Drama itu judulnya apa, ya?"], ["zh", "就是那个，下雨的那部！", "Itu lho, yang ada hujannya!"],
    ["ja", "主人公が記憶をなくすやつ。", "Yang tokohnya hilang ingatan."], ["ko", "재벌 나오는 거 말이야.", "Yang ada konglomeratnya itu."], ["zh", "穿越的那部。", "Yang lompat waktu itu."],
    ["ko", "오늘은 웃긴 거 보자.", "Hari ini nonton yang lucu aja."], ["zh", "我想看甜的。", "Aku mau yang manis-manis."], ["ja", "泣けるのがいい。", "Mau yang bikin nangis."], ["ko", "아무거나 골라 줘.", "Pilihin aja, terserah."],
  ],
  koleksi: [
    ["ko", "오늘은 여기까지.", "Hari ini sampai sini dulu."], ["zh", "又看完一部。", "Satu judul tamat lagi."], ["ja", "あと一話だけ。", "Satu episode lagi aja."],
    ["ko", "어디까지 봤는지 적어 놨어.", "Udah kucatat sampai mana."], ["zh", "下班回家继续看。", "Pulang kerja lanjut lagi."], ["ja", "まだ半分も残ってる。", "Masih ada separuh lagi."],
    ["ko", "이건 아껴 볼래.", "Yang ini mau kutonton pelan-pelan."], ["zh", "明天再追。", "Besok lanjut lagi."], ["ja", "見たいのが増えていく。", "Daftar tontonannya nambah terus."], ["ko", "드디어 다 봤다!", "Akhirnya tamat juga!"],
  ],
  login: [
    ["ja", "おかえり。", "Selamat datang lagi."], ["ko", "오랜만이야.", "Lama nggak ketemu."], ["zh", "你终于来了。", "Akhirnya kamu datang juga."],
    ["ja", "待ってたよ。", "Udah ditungguin, lho."], ["ko", "어제 보던 거 마저 보자.", "Lanjut yang kemarin, yuk."], ["zh", "进来吧。", "Masuk aja."],
    ["ko", "비밀번호 안 까먹었지?", "Passwordnya nggak lupa, kan?"], ["zh", "我们从哪儿继续？", "Kita lanjut dari mana?"], ["ja", "席、取っておいたよ。", "Tempatmu udah kusiapin."], ["ko", "왔어? 앉아.", "Udah datang? Duduk sini."],
  ],
  register: [
    ["zh", "第一次来吗？", "Baru pertama ke sini?"], ["ko", "처음 뵙겠습니다.", "Salam kenal."], ["ja", "ようこそ。", "Selamat datang."],
    ["zh", "你叫什么名字？", "Nama kamu siapa?"], ["ko", "우리 친구 할래?", "Mau temenan nggak?"], ["ja", "ここに名前を書いて。", "Tulis namamu di sini."],
    ["ko", "금방 끝나.", "Cuma sebentar, kok."], ["zh", "一起追剧吧。", "Yuk, nonton drama bareng."], ["ja", "さあ、始めよう。", "Yuk, kita mulai."], ["ko", "자리 있어, 들어와.", "Masih ada tempat, masuk aja."],
  ],
};
// Teks banner kategori di Beranda
const CAPTIONS = {
  k_drama: ["Baru episode dua, udah nangis.", "Payungnya cuma satu, pasti sengaja.", "CEO-nya galak, tapi cuma di awal.", "Makan ramyeon malam-malam itu kode.", "Second lead-nya kasihan banget.", "Enam belas episode kok cepat banget.", "Ibu mertuanya bikin emosi.", "Lagunya langsung masuk playlist.", "Kecelakaan, terus hilang ingatan.", "Habis ini pasti ada flashback."],
  c_drama: ["Empat puluh episode? Gas.", "Bajunya cantik semua.", "Tatap-tatapan doang, udah satu episode.", "Sekolah bareng, nikahnya episode terakhir.", "Siapa yang ngeracunin selirnya?", "Dia nyamar jadi cowok, nggak ada yang sadar.", "Jatuh dari tebing, pasti selamat.", "Kakaknya galak, tapi sayang.", "Gombalnya halus banget.", "Keluarnya dua episode sekaligus."],
  donghua: ["Minggu depan masih lama.", "Naik tingkat lagi, musuhnya nambah.", "Terbang pakai pedang, biar cepat.", "Gurunya ternyata paling kuat.", "Gerakannya mulus banget.", "Baru datang, udah ditantang duel.", "Pilnya satu, yang rebutan sekampung.", "Ngakunya lemah, sekali pukul menang.", "Episodenya pendek, kurang terus.", "Masuk ke foto, ubah masa lalu."],
  anime: ["Season duanya kapan?", "Opening-nya nggak pernah di-skip.", "Makanannya kelihatan enak banget.", "Duduknya pasti dekat jendela.", "Flashback dulu sebelum menang.", "Episode pantai, santai sebentar.", "Baru sayang tokohnya, malah pergi.", "Dua belas episode itu kurang.", "Musuhnya punya alasan sedih.", "Festival sekolah, pasti ada yang nyatain cinta."],
};
const WORLD_LANG = { anime: "ja", donghua: "zh", c_drama: "zh", k_drama: "ko" }, LANG_WORLD = { ko: "k_drama", zh: "c_drama", ja: "anime" };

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

// ---------- Hero ----------
{
  const el = document.getElementById("hero-bg"), page = el?.dataset.page;
  // Beranda K-drama punya tangga 16 episode sendiri (kdrama.js), C-drama dan donghua punya lukisan sendiri (cermin.js)
  if (LINES[page] && (el.closest(".auth") || (!["c_drama", "donghua"].includes(world) && !(world === "k_drama" && page === "beranda")))) {
    // Login dan daftar memakai semua bahasa. Halaman lain hanya bahasa dunianya, diulang sampai 10 gambar
    const all = !!el.closest(".auth"), pool = all ? LINES[page] : LINES[page].filter(([lang]) => lang === WORLD_LANG[world]), lines = Array.from({ length: 10 }, (_, i) => pool[i % pool.length]);
    const used = {}, skip = Object.keys(LINES).indexOf(page); // tiap halaman mulai dari adegan yang berbeda
    const slides = lines.map(([lang]) => { const w = all ? LANG_WORLD[lang] : world; return scene(w, skip * 3 + (used[w] = (used[w] ?? -1) + 1)); });
    const box = el.parentElement, bar = document.createElement("div");
    bar.className = "slides"; bar.setAttribute("role", "group"); bar.setAttribute("aria-label", "Adegan");
    bar.innerHTML = `<button class="pause" type="button"></button>` + lines.map((_, i) => `<button class="dot" type="button" data-i="${i}" aria-label="Adegan ${i + 1} dari ${lines.length}"></button>`).join("");
    box.append(bar);
    const say = (i) => { const [lang, asli, sub] = lines[i], original = box.querySelector(".asli"); original.lang = lang; original.textContent = asli; box.querySelector(".sub").textContent = sub; };
    say(0);
    // Dunia Anime: gambarnya hitam putih, lalu disapu kuas tinta. Dunia lain bergeser ke samping
    let ink;
    if (world === "anime" && !all) { const c = document.createElement("canvas"); c.className = "ink"; el.after(c); ink = inkHero(box, c); } else el.classList.add("geser");
    const show = slideshow(el, slides, { every: ink ? 8000 : 5000, onShow: (s, i) => {
      say(i); ink?.(s.src);
      box.querySelector(".credit").textContent = `Adegan: ${s.title}`;
      bar.querySelectorAll(".dot").forEach((d, n) => (n === i ? d.setAttribute("aria-current", "true") : d.removeAttribute("aria-current")));
    } });
    const pause = bar.querySelector(".pause"), label = () => { pause.setAttribute("aria-label", paused ? "Putar pergantian gambar" : "Jeda pergantian gambar"); pause.title = pause.getAttribute("aria-label"); pause.classList.toggle("off", paused); };
    label();
    bar.addEventListener("click", (e) => {
      if (e.target.closest(".pause")) { paused = !paused; label(); } // berlaku untuk semua bagian di halaman ini
      else if (e.target.dataset.i) show(+e.target.dataset.i);
    });
  }
}
