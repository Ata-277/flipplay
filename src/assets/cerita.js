// Jalan cerita dunia K-drama, C-drama, dan donghua: lukisan di atas halaman diteruskan ke belakang semua isinya, dari atas sampai bawah.
// Tiap bagian halaman punya tempatnya sendiri. Bagian yang panjang melewati beberapa tempat bergantian. Gambarnya di assets/<dunia>/tempat/.
// [bagian, tempat yang dilewati, benda kecil: nama atau "nama:cara gerak" (jalan, terbang, gantung, kiri)]
const CERITA = {
  k_drama: {
    beranda: [["#latest", ["tembok"], ["kucing"]], ["#faces", ["pasar"]], [".last", ["kedai"]], ["#finish", ["sungai"], ["sepeda", "gadis:jalan"]]],
    dunia: [["#cast", ["jalanhujan", "haltebus", "tangga"], ["anjing"]], ["#bday", ["taman"], ["pos"]]],
    galeri: [["#slots", ["fajar"], ["kucing"]], ["#mading", ["langitsore"], ["gadis:jalan"]]],
    jurnal: [["#rec-out", ["desalaut", "bambu", "gangretro"], ["sepeda"]]],
    vibegrid: [["#anime-grid", ["musimsemi", "musimpanas", "musimgugur", "musimsalju"], ["gadis:jalan"]]],
    koleksi: [["#shelf", ["kamar"], ["kucing"]], ["#lib", ["raktoko"], ["ransel"]], [".folder", ["mejakafe", "langitsiang"], ["anjing"]]],
  },
  c_drama: {
    beranda: [["#latest", ["pasarkuno"], ["lentera:gantung"]], ["#faces", ["paviliun"], ["bangau"]], [".last", ["dermaga"], ["perahu:jalan"]], ["#finish", ["latihan"], ["putri:jalan"]]],
    dunia: [["#cast", ["latihan", "kemah", "atapkota"], ["bangau"]], ["#bday", ["halaman"], ["lentera:gantung"]]],
    galeri: [["#slots", ["jembatan"], ["putri:jalan"]], ["#mading", ["dermaga"], ["perahu:jalan"]]],
    jurnal: [["#rec-out", ["kafilah", "bambutinta", "jembatan"], ["bangau"]]],
    vibegrid: [["#anime-grid", ["perpustakaan", "halaman", "salju", "pasarkuno"], ["putri:jalan"]]],
    koleksi: [["#shelf", ["halaman"], ["lentera:gantung"]], ["#lib", ["perpustakaan", "salju"], ["bangau"]]],
  },
  donghua: {
    beranda: [["#latest", ["pulauawan"], ["pendekar:terbang"]], [".last", ["kotalampion"], ["lampion:gantung"]], ["#finish", ["lembahbunga"], ["rubah"]]],
    dunia: [["#chars", ["medanapi", "guakristal", "hutanroh"], ["rubah"]], ["#bday", ["jembatanawan"], ["pendekar:terbang"]]],
    galeri: [["#slots", ["puncakpagi"], ["pendekar:terbang"]], ["#mading", ["lautbintang"], ["ikan:terbang"]]],
    jurnal: [["#rec-out", ["jembatanawan", "hutanroh", "lembahbunga"], ["rubah"]], ["#cd", ["lautbintang"], ["ikan:terbang"]]],
    vibegrid: [["#anime-grid", ["guakristal", "puncakpagi", "kotalampion", "medanapi"], ["pendekar:terbang"]]],
    koleksi: [["#shelf", ["lembahbunga"], ["rubah"]], ["#lib", ["perpuslangit"], ["pendekar:terbang"]], [".folder", ["pulauawan", "lautbintang"], ["ikan:terbang"]]],
  },
};
// Yang melayang di tiap tempat. Yang tidak ditulis di sini memakai serbuk bunga
const UDARA = { kelopak: "tembok musimsemi lembahbunga halaman", cahaya: "pasar kedai kotalampion pasarkuno paviliun hutanroh guakristal lautbintang kamar raktoko", hujan: "jalanhujan", salju: "musimsalju salju", daun: "musimgugur langitsore gangretro bambu bambutinta", bara: "medanapi" };
const BUTIR = {
  kelopak: { warna: ["#f4a9b8", "#f9c9d2", "#ee8fa3"], turun: 0.085 }, daun: { warna: ["#f0c64a", "#e8a93c", "#f7dd86"], turun: 0.07 }, serbuk: { warna: ["#ffffff", "#fdf3d0", "#f6d7de"], turun: 0.03 },
  cahaya: { warna: ["#ffd98a", "#ffe9b8", "#ffc46b"], turun: -0.03 }, bara: { warna: ["#ff9a4d", "#ffc27a", "#f2542d"], turun: -0.07 }, salju: { warna: ["#ffffff", "#f4f8ff", "#ffffff"], turun: 0.06 }, hujan: { warna: ["#dceaf2", "#c4d9e6", "#ffffff"], turun: 0.95 },
};
{
  const halaman = { beranda: "#latest", dunia: "#bday", galeri: "#slots", jurnal: "#rec-out", vibegrid: "#anime-grid", koleksi: "#lib" };
  const nama = Object.keys(halaman).find((h) => document.querySelector(halaman[h])), daftar = CERITA[world]?.[nama];
  if (daftar) {
    const main = document.querySelector("main"), map = { k_drama: "kdrama", c_drama: "cdrama", donghua: "donghua" }[world];
    const alamat = (n) => new URL(`${map}/tempat/${n}.webp`, document.querySelector('script[src*="cerita.js"]').src).href;
    const bagian = daftar.map(([pilih, tempat, benda = []]) => ({ el: document.querySelector(pilih)?.closest("section"), tempat, benda })).filter(({ el }) => el);
    main.classList.add("cerita");
    bagian.forEach(({ el, benda }) => {
      el.classList.add("adegan");
      benda.forEach((b) => { const [n, gerak = ""] = b.split(":"), g = new Image(); g.alt = ""; g.loading = "lazy"; g.src = alamat(n); g.className = `benda-kecil ${n} ${gerak}`; el.append(g); });
    });

    // Gulungan: petak lukisan setinggi kira-kira satu layar, saling tumpang 110px supaya tepinya merembes satu sama lain
    const gulungan = document.createElement("div"); gulungan.className = "gulungan"; gulungan.setAttribute("aria-hidden", "true"); main.prepend(gulungan);
    let petak = [];
    const gelar = () => {
      const tampak = bagian.filter(({ el }) => el.offsetHeight), baru = [];
      tampak.forEach(({ el, tempat }, i) => {
        const atas = el.offsetTop - (i ? 0 : world === "k_drama" && innerWidth <= 900 ? -70 : 100), bawah = tampak[i + 1]?.el.offsetTop ?? el.offsetTop + el.offsetHeight, n = Math.max(1, Math.round((bawah - atas) / 900)), t = (bawah - atas) / n;
        for (let j = 0; j < n; j++) baru.push({ tempat: tempat[j % tempat.length], atas: atas + j * t - 110, tinggi: t + 220 });
      });
      while (gulungan.children.length > baru.length) gulungan.lastChild.remove();
      while (gulungan.children.length < baru.length) gulungan.append(document.createElement("i"));
      baru.forEach((p, i) => { const g = gulungan.children[i], gambar = `url("${alamat(p.tempat)}")`; g.style.top = `${p.atas}px`; g.style.height = `${p.tinggi}px`; if (g.dataset.bg !== gambar) { g.dataset.bg = gambar; bgSoon.observe(g); } });
      petak = baru;
    };
    new ResizeObserver(gelar).observe(main); gelar();

    if (!calm) {
      const udara = document.createElement("canvas"), k = udara.getContext("2d"); udara.className = "udara"; udara.setAttribute("aria-hidden", "true"); gulungan.after(udara);
      const butir = Array.from({ length: 26 }, (_, i) => ({ x: Math.random(), y: Math.random(), z: 0.5 + Math.random() * 0.8, p: Math.random() * 6.3, i: i % 3 }));
      const ukur = () => { udara.width = innerWidth; udara.height = innerHeight; }; addEventListener("resize", ukur); ukur();
      let dulu = 0, kosong = true;
      const terbang = (t) => {
        requestAnimationFrame(terbang); if (document.hidden || t - dulu < 33) return; const dt = Math.min(0.1, (t - dulu) / 1000); dulu = t;
        const y = innerHeight / 2 - main.getBoundingClientRect().top, kini = petak.find((p) => y > p.atas + 110 && y < p.atas + p.tinggi - 110);
        if (!kini && kosong) return; k.clearRect(0, 0, udara.width, udara.height); kosong = !kini; if (!kini) return;
        const jenis = Object.keys(UDARA).find((u) => UDARA[u].split(" ").includes(kini.tempat)) ?? "serbuk", { warna, turun } = BUTIR[jenis];
        for (const b of butir) {
          b.y += dt * b.z * turun; b.x += jenis === "hujan" ? -dt * 0.05 : dt * 0.016 * Math.sin(t / 1400 + b.p); if (b.y > 1.05) b.y = -0.05; if (b.y < -0.05) b.y = 1.05; if (b.x < -0.02) b.x = 1.02;
          k.save(); k.translate(b.x * udara.width, b.y * udara.height); k.fillStyle = k.strokeStyle = warna[b.i]; k.globalAlpha = turun < 0 ? 0.45 + 0.4 * Math.sin(t / 700 + b.p) : 0.85; k.beginPath();
          if (jenis === "hujan") { k.lineWidth = 1.4; k.globalAlpha = 0.7; k.moveTo(0, 0); k.lineTo(-2, 24 * b.z); k.stroke(); }
          else if (jenis === "kelopak" || jenis === "daun") { k.rotate((t / 1300) * b.z + b.p); k.ellipse(0, 0, 7 * b.z, 4.2 * b.z * Math.abs(Math.cos(t / 900 + b.p)) + 1, 0, 0, 6.3); k.fill(); }
          else { k.arc(0, 0, (turun < 0 || jenis === "salju" ? 4 : 3) * b.z, 0, 6.3); k.fill(); }
          k.restore();
        }
      };
      requestAnimationFrame(terbang);
    }
  }
}
