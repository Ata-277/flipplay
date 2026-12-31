// Pembuka semua halaman: satu warna tegas, satu tokoh besar, judul raksasa, satu tombol. Dimuat setelah cermin.js dan ink.js.
// Gambarnya tokoh tanpa latar di assets/poster/. Di C-drama dan donghua hasilnya terpantul di air (cermin.js), di Anime bisa disapu kuas (ink.js).
// warna: [bidang, tulisan, penegas]. judul: tiap baris [teks, besarnya]. tokoh: [berkas, aksara di belakangnya, tinggi (1 = setinggi pembuka), nama, keterangan, rapat (true = menempel di tepi kanan layar)]
const POSTER = {
  anime: {
    login: { warna: ["#ffd21f", "#17120a", "#e2321f"], judul: [["Selamat", 0.7], ["datang"], ["lagi."]], tokoh: [["topeng", "見", 0.84]] },
    register: { warna: ["#ffd21f", "#17120a", "#e2321f"], judul: [["Baru", 0.7], ["pertama"], ["ke sini?"]], tokoh: [["jam", "今", 0.8]] },
    beranda: { warna: ["#ffd21f", "#17120a", "#e2321f"], judul: [["Di balik", 0.62], ["layar"], ["biasa"]], tokoh: [["samurai", "界", 0.98, "", "", true]] },
    dunia: { warna: ["#ff5a35", "#1d0a05", "#ffd21f"], judul: [["Kayaknya", 0.66], ["pernah"], ["lihat"]], tokoh: [["topeng", "誰", 0.84]] },
    galeri: { warna: ["#5fd0e6", "#08202a", "#ffd21f"], judul: [["Berapa"], ["menit"], ["lagi?", 0.8]], tokoh: [["jam", "今", 0.84]] },
    jurnal: { warna: ["#ff9d1c", "#201003", "#e2321f"], judul: [["Ada yang", 0.62], ["mirip"], ["nggak?"]], tokoh: [["ramen", "次", 0.8]] },
    vibegrid: { warna: ["#c4e35a", "#141b05", "#ff5a35"], judul: [["Judulnya", 0.72], ["apa ya,"], ["lupa."]], tokoh: [["kacapembesar", "何", 0.96, "", "", true]] },
    koleksi: { warna: ["#b9a3f7", "#160c33", "#ffd21f"], judul: [["Satu", 0.62], ["episode"], ["lagi aja."]], tokoh: [["manga", "見", 0.88]] },
  },
  k_drama: {
    login: { warna: ["#ffb0c0", "#4a0f26", "#c8234c"], judul: [["Selamat", 0.7], ["datang"], ["lagi."]], tokoh: [["pejuang", "캔디", 0.98]] },
    register: { warna: ["#ffb0c0", "#4a0f26", "#c8234c"], judul: [["Baru", 0.7], ["pertama"], ["ke sini?"]], tokoh: [["sahabat", "봄", 0.8]] },
    beranda: { warna: ["#ffb0c0", "#4a0f26", "#c8234c"], judul: [["Udah nangis di", 0.5], ["episode"], ["berapa?"]], tokoh: [["nangis", "밤", 0.86]] },
    dunia: { warna: ["#a3d6f2", "#0f2d4c", "#f2708a"], judul: [["Kamu tim", 0.7], ["yang"], ["mana?"]], tokoh: [["dingin", "츤데레", 0.98, "Si Dingin", "Katanya cuma kebetulan lewat. Tiap hari."], ["pejuang", "캔디", 0.98, "Pejuang Kehidupan", "Kerja sambilannya tiga, senyumnya tetap satu."], ["sahabat", "친구", 0.8, "Sahabat Masa Kecil", "Suka dari SD. Ngakunya episode lima belas."], ["joseon", "조선", 0.94, "Bintang Masa Lalu", "Hanboknya rapi, hatinya berantakan."]] },
    galeri: { warna: ["#ffdf7e", "#46280a", "#e0633f"], judul: [["Hari ini tayang", 0.5], ["jam"], ["berapa?"]], tokoh: [["jamk", "아침", 0.76]] },
    jurnal: { warna: ["#ff9f80", "#4b1408", "#fff0c9"], judul: [["Lagi pengin", 0.56], ["cerita"], ["gimana?"]], tokoh: [["ramyun", "라면", 0.7]] },
    vibegrid: { warna: ["#7fb8e6", "#0b2647", "#ffdf7e"], judul: [["Itu lho, yang", 0.52], ["ada"], ["payungnya."]], tokoh: [["payungk", "우산", 0.84]] },
    koleksi: { warna: ["#a5dfc6", "#0c3a30", "#f2708a"], judul: [["Hari ini", 0.62], ["sampai"], ["sini dulu."]], tokoh: [["kopi", "커피", 0.72]] },
  },
  c_drama: {
    login: { warna: ["#e4e9ea", "#0c0e0f", "#0c0e0f"], judul: [["Selamat", 0.7], ["datang"], ["lagi."]], tokoh: [["zhuge", "书", 0.96]] },
    register: { warna: ["#e4e9ea", "#0c0e0f", "#0c0e0f"], judul: [["Baru", 0.7], ["pertama"], ["ke sini?"]], tokoh: [["mulan", "花", 0.94]] },
    beranda: { warna: ["#f4f6f6", "#0c0e0f", "#0c0e0f"], judul: [["Udah sampai", 0.56], ["dinasti"], ["mana?"]], tokoh: [["kaisar", "天子", 0.98]] },
    dunia: { warna: ["#ccd3d5", "#0c0e0f", "#0c0e0f"], judul: [["Eh, itu", 0.6], ["siapa yang"], ["main?"]], tokoh: [["guanyu", "关羽", 0.96, "Guan Yu", "Setia sampai akhir. Goloknya lebih tinggi dari orangnya."], ["zhuge", "诸葛亮", 0.96, "Zhuge Liang", "Penasihat Shu Han. Kipas bulunya nggak pernah ketinggalan."], ["mulan", "花木兰", 0.94, "Hua Mulan", "Berangkat perang menggantikan ayahnya, menyamar jadi laki-laki."], ["zhaoyun", "赵云", 0.92, "Zhao Yun", "Menerobos kepungan sendirian, sambil menggendong bayi tuannya."], ["suntzu", "孙子", 0.94, "Sun Tzu", "Penulis Seni Perang. Paling suka menang tanpa bertempur."], ["lubu", "吕布", 0.96, "Lü Bu", "Petarung yang paling ditakuti di era Tiga Kerajaan."], ["zhengyisao", "郑一嫂", 0.94, "Zheng Yi Sao", "Memimpin ratusan kapal bajak laut, lalu pensiun dengan selamat."], ["yuefei", "岳飞", 0.96, "Yue Fei", "Jenderal Dinasti Song. Konon janji setianya ditato di punggung."], ["hanxin", "韩信", 0.96, "Han Xin", "Dulu diremehkan orang sekampung, lalu ikut mendirikan Dinasti Han."], ["zhenghe", "郑和", 0.96, "Zheng He", "Laksamana Dinasti Ming. Armadanya singgah sampai Nusantara dan Afrika."]] },
    galeri: { warna: ["#e4e9ea", "#0c0e0f", "#0c0e0f"], judul: [["Hari ini tayang", 0.5], ["jam"], ["berapa?"]], tokoh: [["gong", "晨", 0.84]] },
    jurnal: { warna: ["#b3bcbf", "#0c0e0f", "#0c0e0f"], judul: [["Habis ini", 0.6], ["nonton"], ["apa?"]], tokoh: [["kuda", "草原", 0.86]] },
    vibegrid: { warna: ["#f4f6f6", "#0c0e0f", "#0c0e0f"], judul: [["Judulnya", 0.74], ["apa ya,"], ["lupa."]], tokoh: [["sarjana", "竹简", 0.88]] },
    koleksi: { warna: ["#d6dcde", "#0c0e0f", "#0c0e0f"], judul: [["Hari ini", 0.62], ["sampai"], ["sini dulu."]], tokoh: [["bangau", "鹤", 0.72]] },
  },
  donghua: {
    login: { warna: ["#bf2917", "#ffeac2", "#ffc94d"], judul: [["Selamat", 0.7], ["datang"], ["lagi."]], tokoh: [["rubah", "狐", 0.78]] },
    register: { warna: ["#bf2917", "#ffeac2", "#ffc94d"], judul: [["Baru", 0.7], ["pertama"], ["ke sini?"]], tokoh: [["pendekar", "剑", 0.92]] },
    beranda: { warna: ["#bf2917", "#ffeac2", "#ffc94d"], judul: [["Udah naik ke", 0.54], ["langit"], ["berapa?"]], tokoh: [["naga", "九重天", 0.96]] },
    dunia: { warna: ["#0e6656", "#f3ffe4", "#ffc94d"], judul: [["Jagoanmu", 0.76], ["yang"], ["mana?"]], tokoh: [["zirah", "天将", 0.98, "Dewa Perang Zirah Langit", "Zirahnya paling berat, larinya paling cepat."], ["pedang", "剑神", 0.98, "Dewa Pedang Tunggal", "Pedangnya satu, temannya nol."], ["pendekar", "剑", 0.92, "Pendekar Muda", "Baru sekte luar, gayanya sudah tetua."]] },
    galeri: { warna: ["#2b2f7d", "#ffe9b0", "#ff7a5c"], judul: [["Hari ini tayang", 0.5], ["jam"], ["berapa?"]], tokoh: [["jamair", "午", 0.88]] },
    jurnal: { warna: ["#f0ae22", "#3d0d04", "#bf2917"], judul: [["Habis ini masuk", 0.5], ["alam"], ["mana?"]], tokoh: [["rubah", "九尾狐", 0.78]] },
    vibegrid: { warna: ["#57268a", "#ffe7f0", "#ffc94d"], judul: [["Lagi nyari", 0.6], ["apa?"]], tokoh: [["phoenix", "凤凰", 0.94]] },
    koleksi: { warna: ["#0b7584", "#fff3d2", "#ffc94d"], judul: [["Hari ini", 0.62], ["sampai"], ["sini dulu."]], tokoh: [["kura", "浮海城", 0.66]] },
  },
};

{
  const hero = document.querySelector(".pembuka"), isi = hero && POSTER[world][hero.dataset.page];
  if (isi) {
    const akar = document.documentElement, { warna, judul, tokoh } = isi, LAMA = 8000;
    ["bidang", "tulis", "tegas"].forEach((n, i) => akar.style.setProperty(`--${n}-asli`, warna[i]));
    const terang = parseInt(warna[0].slice(1, 3), 16) * 0.3 + parseInt(warna[0].slice(3, 5), 16) * 0.59 + parseInt(warna[0].slice(5), 16) * 0.11 > 125;
    akar.dataset.bidang = terang ? "terang" : "gelap"; // menentukan logo di menu

    // Judul raksasa: tiap baris dibuat selebar kolomnya, tanpa keluar dari pembuka
    const wrap = hero.querySelector(".wrap"), h1 = hero.querySelector("h1");
    h1.innerHTML = judul.map(([teks, besar = 1]) => `<span style="--s:${besar}">${teks}</span>`).join(" ");
    const masuk = hero.closest(".auth"), sempitkah = () => hero.clientWidth < 900 && !masuk; // login: tokohnya selalu di samping judul, kolomnya sudah berbagi dengan formulir
    const pas = () => {
      const sempit = sempitkah(), baris = [...h1.children];
      h1.style.setProperty("--f", "100px");
      const lebar = Math.max(...baris.map((b) => b.getBoundingClientRect().width)), tinggi = h1.offsetHeight, lain = wrap.offsetHeight - tinggi;
      const muatLebar = sempit ? h1.clientWidth : h1.clientWidth * 0.53, muatTinggi = sempit ? hero.clientHeight * 0.36 : hero.clientHeight - 150 - lain;
      h1.style.setProperty("--f", `${Math.max(40, Math.min((muatLebar / lebar) * 100, (muatTinggi / tinggi) * 100, 250))}px`);
    };

    // Satu lukisan utuh: bidang warna, aksara samar, lalu tokohnya berdiri di tepi bawah
    const alamat = (n) => new URL(`poster/${n}.webp`, document.querySelector('script[src*="poster.js"]').src).href;
    const muat = new Map(), ambil = (n) => muat.get(n) ?? muat.set(n, (async () => { const m = new Image(); m.src = alamat(n); await m.decode(); return m; })()).get(n);
    const huruf = { anime: '"Noto Serif JP","Yu Mincho"', k_drama: '"Tulisan Korea","Malgun Gothic"', c_drama: '"Kuas Cina","KaiTi"', donghua: '"Kuas Cina","KaiTi"' }[world];
    const cat = (nama) => getComputedStyle(akar).getPropertyValue(nama).trim() && (() => { hero.style.color = `var(${nama})`; const c = getComputedStyle(hero).color; hero.style.color = ""; return c; })();
    const susun = ([, aksara, besar, , , rapat], m, bidang = cat("--bidang"), tulis = cat("--tulis")) => {
      const W = hero.clientWidth, H = hero.clientHeight, sempit = sempitkah(), r = Math.min(devicePixelRatio, 1.5, 1920 / W), c = document.createElement("canvas"), k = c.getContext("2d");
      c.width = W * r; c.height = H * r; k.scale(r, r); k.fillStyle = bidang; k.fillRect(0, 0, W, H);
      const isiW = Math.min(1144, W - 40), cx = sempit ? W * 0.56 : W / 2 + isiW * 0.285, atas = sempit ? Math.max(H * 0.5, wrap.offsetTop + wrap.offsetHeight + 6) : 70, ruang = H - atas;
      const n = aksara.length, px = Math.min((ruang * 0.98) / n, sempit ? W * 0.62 : isiW * 0.52);
      k.fillStyle = tulis; k.globalAlpha = 0.13; k.font = `400 ${px}px ${huruf},serif`; k.textAlign = "center"; k.textBaseline = "middle";
      [...aksara].forEach((a, i) => k.fillText(a, cx + (sempit ? -W * 0.12 : isiW * 0.05), atas + ruang / 2 + (i - (n - 1) / 2) * px));
      k.globalAlpha = 1; k.imageSmoothingQuality = "high";
      const s = Math.min(((sempit ? ruang : H - 64) * besar) / m.naturalHeight, (sempit ? W * 0.86 : rapat ? W * 0.46 : isiW * 0.47) / m.naturalWidth), w = m.naturalWidth * s, h = m.naturalHeight * s;
      const y = besar >= 0.9 ? H - h : atas + (ruang - h) * (sempit ? 0.6 : 0.5); // yang berdiri menapak di tepi bawah, benda mengambang di tengah
      k.drawImage(m, rapat ? W - w : Math.min(cx - w / 2, W - w - 8), y, w, h);
      return c;
    };

    // Cara tampilnya beda tiap dunia
    const cermin = !masuk && ["c_drama", "donghua"].includes(world) && pasangCermin(hero);
    const kuas = world === "anime" && (() => { const c = document.createElement("canvas"); c.className = "kuas-tinta"; hero.prepend(c); return inkHero(hero, c); })();
    const pasang = (c, langsung) => {
      if (cermin) return cermin(c, langsung);
      const lama = hero.querySelectorAll(".bidang"); c.className = `bidang${langsung || !lama.length ? "" : " masuk"}`; c.setAttribute("aria-hidden", "true");
      hero.prepend(c); if (kuas) c.after(hero.querySelector(".kuas-tinta"));
      lama.forEach((x) => { hero.prepend(x); setTimeout(() => x.remove(), langsung ? 0 : 900); });
    };
    let kini = 0, giliran = 0, timer, jalan = !calm, siap;
    const gambar = (m, langsung) => {
      pasang(susun(tokoh[kini], m), langsung);
      kuas && susun(tokoh[kini], m, cat("--tegas")).toBlob((b) => b && kuas(URL.createObjectURL(b)), "image/webp", 0.9); // sapuan kuas membuka warna kedua
    };
    const ke = async (i) => {
      const ini = ++giliran; clearTimeout(timer);
      try { const [m] = await Promise.all([ambil(tokoh[i][0]), document.fonts.load(`40px ${huruf.split(",")[0]}`, tokoh[i][1])]); if (ini !== giliran) return; kini = i; siap = m; gambar(m); } catch (e) { return console.warn("Tokoh gagal dimuat:", e); }
      if (tokoh.length < 2) return;
      siapa.querySelector("b").textContent = tokoh[i][3]; siapa.querySelector("span").textContent = tokoh[i][4];
      if (jalan) timer = setTimeout(function lagi() { document.hidden || hero.getBoundingClientRect().bottom < 0 ? (timer = setTimeout(lagi, LAMA)) : ke((kini + 1) % tokoh.length); }, LAMA);
      ambil(tokoh[(i + 1) % tokoh.length][0]).catch(() => {});
    };
    const siapa = document.createElement("div");
    if (tokoh.length > 1) {
      siapa.className = "siapa"; siapa.innerHTML = '<p><b></b><span></span></p><button type="button" class="jeda"></button><button type="button" class="lanjut">Berikutnya</button>'; wrap.append(siapa);
      const jeda = siapa.querySelector(".jeda"), label = () => { jeda.textContent = jalan ? "Jeda" : "Putar"; }; label();
      siapa.addEventListener("click", (e) => { if (e.target === jeda) { jalan = !jalan; label(); clearTimeout(timer); if (jalan) ke((kini + 1) % tokoh.length); } else if (e.target.closest(".lanjut")) ke((kini + 1) % tokoh.length); });
    }
    let ukuran = "", tunda;
    const ukur = () => { pas(); const baru = `${hero.clientWidth}x${hero.clientHeight}`; if (baru === ukuran) return; ukuran = baru; clearTimeout(tunda); if (siap) tunda = setTimeout(() => gambar(siap, true), 120); };
    new ResizeObserver(ukur).observe(hero); new ResizeObserver(pas).observe(wrap.querySelector(".who") ?? h1.nextElementSibling ?? h1);
    new MutationObserver(() => siap && gambar(siap, true)).observe(akar, { attributes: true, attributeFilter: ["data-theme"] });
    document.fonts.ready.then(pas); ke(0);
  }
}

// Gambar katalog dibuka besar di jendela sendiri
const bukaGambar = (src, nama, kalimat) => {
  const d = document.createElement("dialog"); d.className = "lihat"; d.setAttribute("aria-label", nama);
  d.innerHTML = `<img src="${src}" alt=""><div><h2>${nama}</h2><p>${kalimat}</p><button class="btn solid" type="button">Tutup</button></div>`;
  d.addEventListener("click", (e) => { if (e.target === d || e.target.closest("button")) d.close(); }); d.addEventListener("close", () => setTimeout(() => d.remove(), 200));
  document.body.append(d); d.showModal();
};
