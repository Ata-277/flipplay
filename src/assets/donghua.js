// Dunia donghua: isi lukisan untuk cermin.js, katalog di halaman Cari, dan folder tema di Koleksi. Dimuat sebelum cermin.js.
// berkas: [nama, aksara, kalimat, unsur, folder, letak tokohnya dari kiri (0 sampai 1)]
const DUNIA_DONGHUA = {
  langit: ["Langit Sembilan Lapis", "九重天", "Ini baru lapis pertama. Masih delapan lagi.", "Naga Sekte", "sekte", 0.8],
  gerbang: ["Gerbang Alam Roh", "灵界门", "Masuknya gampang. Pulangnya nunggu season dua.", "Sekte", "sekte", 0.5],
  kawah: ["Kawah Api Abadi", "天火渊", "Apinya satu, yang rebutan seluruh sekte.", "Api", "skill", 0.6],
  hutan: ["Hutan Bintang Raksasa", "星林", "Niatnya cari ramuan, ketemunya monster purba.", "Monster", "monster", 0.6],
  kotalaut: ["Kota Terapung", "浮海城", "Alamatnya pindah terus, kura-kuranya jalan.", "Sekte Monster", "sekte", 0.55],
  puncak: ["Puncak Tribulasi Petir", "雷劫峰", "Naik tingkat dulu, disambarnya belakangan.", "Petir", "skill", 0.6],
  tulang: ["Kuil Tulang Naga", "龙骨陵", "Naganya tinggal tulang, galaknya masih.", "Naga Monster", "monster", 0.55],
  alkemis: ["Kultivator Api Suci", "丹师", "Siang bikin pil, malam bakar musuh.", "Api", "skill", 0.8],
  pedang: ["Dewa Pedang Tunggal", "剑神", "Pedangnya satu, temannya nol.", "Pedang", "skill", 0.77],
  jiwa: ["Penguasa Jiwa", "鬼道", "Serulingnya merdu. Yang datang bukan penonton.", "Monster", "monster", 0.55],
  penjinak: ["Penjinak Binatang Purba", "御兽", "Kendaraannya bernapas, jangan parkir sembarangan.", "Naga Monster", "monster", 0.5],
  zirah: ["Dewa Perang Zirah Langit", "天将", "Zirahnya paling berat, larinya paling cepat.", "Petir", "skill", 0.8],
  roh: ["Pagi", "晨", "Aura roh lagi naik dari lembah. Pas buat satu episode.", "", "sekte", 0.6],
  arena: ["Siang", "午", "Puncak Yang. Arenanya panas, istirahatmu sebentar.", "Sekte", "skill", 0.6],
  senja: ["Sore", "傍晚", "Gerbang senja kebuka. Roh keluar, kamu pulang.", "Monster", "monster", 0.6],
  bulan: ["Malam", "夜", "Bulan iblis sudah penuh. Satu episode lagi, terus tidur.", "Monster", "monster", 0.6],
  hujanpedang: ["Hujan pedang", "剑雨", "Payung biasa nggak bakal cukup.", "Pedang", "skill", 0.8],
  badai: ["Badai tribulasi", "雷暴", "Satu orang naik tingkat, satu kota mati lampu.", "Petir", "skill", 0.6],
  salju: ["Salju beku jiwa", "魂雪", "Dinginnya sampai ke kehidupan sebelumnya.", "", "sekte", 0.6],
  abu: ["Abu api langit", "天烬", "Kelihatannya salju. Jangan ditangkap.", "Api", "skill", 0.6],
  dewa: ["Alam Dewa", "仙界", "Buat yang suka naik tingkat sampai jadi dewa.", "Sekte", "sekte", 0.6],
  iblis: ["Alam Iblis", "魔界", "Buat yang suka tokoh utamanya agak jahat.", "Api Monster", "monster", 0.6],
  purba: ["Alam Binatang Purba", "兽界", "Buat yang suka satu tim lawan monster besar.", "Monster", "monster", 0.5],
  hampa: ["Alam Void", "虚空", "Buat yang suka cerita bikin mikir.", "", "skill", 0.55],
  sekte: ["Gunung Sekte", "宗门", "Tangganya sepuluh ribu. Itu baru tes masuknya.", "Sekte", "sekte", 0.6],
  tarung: ["Duel di Langit", "斗法", "Dia bawa satu tombak. Lawannya bawa satu langit api.", "Pedang Api", "skill", 0.6],
  rubah: ["Rubah Ekor Sembilan", "九尾狐", "Ekornya sembilan, janjinya jangan dipercaya.", "Monster", "monster", 0.6],
  phoenix: ["Phoenix", "凤凰", "Mati, hidup lagi, sekalian ganti bulu.", "Api Monster", "monster", 0.6],
};
const ISI_DONGHUA = (() => {
  const g = (berkas, kelompok = "", nama, aksara, kalimat) => { const d = DUNIA_DONGHUA[berkas]; return [berkas, nama ?? d[0], aksara ?? d[1], kelompok, kalimat ?? d[2], d[5]]; };
  return {
    beranda: { judul: "Udah naik ke langit berapa?", gambar: ["langit", "gerbang", "kawah", "hutan", "kotalaut", "puncak", "tulang"].map((x) => g(x)) },
    dunia: { judul: "Jagoanmu yang mana?", gambar: ["alkemis", "pedang", "jiwa", "penjinak", "zirah"].map((x) => g(x)) },
    galeri: { judul: "Hari ini tayang jam berapa?", gambar: [...["roh", "arena", "senja", "bulan"].map((x) => g(x, "Waktu")), ...["hujanpedang", "badai", "salju", "abu"].map((x) => g(x, "Cuaca"))], mulai: () => { const j = new Date().getHours(); return j < 5 ? 3 : j < 11 ? 0 : j < 15 ? 1 : j < 18 ? 2 : 3; } },
    jurnal: { judul: "Habis ini masuk alam mana?", gambar: ["dewa", "iblis", "purba", "hampa"].map((x) => g(x)) },
    vibegrid: { judul: "Lagi nyari apa?", gambar: [g("kawah", "", "Api", "火", "Yang bakar-bakaran, dari pil sampai gunung."), g("badai", "", "Petir", "雷", "Yang disambar biasanya tokoh utamanya."), g("hujanpedang", "", "Pedang", "剑", "Dipakai tarung, dipakai juga buat terbang."), g("langit", "", "Naga", "龙", "Yang hidup, yang tinggal tulang, dan yang ditunggangi."), g("rubah", "", "Monster", "妖", "Yang lucu juga masuk sini, hati-hati."), g("sekte", "", "Sekte", "宗", "Tempat latihan, tempat ribut.")] },
    koleksi: { judul: "Hari ini sampai sini dulu.", gambar: [g("sekte", "", "Sekte & Istana", "宫", "Semua tempat megah, termasuk yang melayang."), g("tarung", "", "Pertarungan & Skill", "战", "Pedang, api, dan petir tribulasi."), g("phoenix", "", "Monster & Roh", "妖", "Naga, phoenix, rubah, dan satu yang tinggal tulang.")] },
  };
})();

// ---------- Katalog di Cari, folder tema di Koleksi ----------
if (world === "donghua" && document.querySelector("#hero-bg:not(.auth *)")) {
  const halaman = document.getElementById("hero-bg")?.dataset.page, main = document.querySelector("main");
  const kecil = (b) => `assets/donghua/kecil/${b}.webp`;
  const kartu = (b) => { const [nama, aksara, kalimat] = DUNIA_DONGHUA[b]; return `<li><button type="button" data-benda="${b}"><img src="${kecil(b)}" alt="" loading="lazy" decoding="async"><span lang="zh" aria-hidden="true">${aksara}</span><b>${nama}</b><small>${kalimat}</small></button></li>`; };
  const semua = Object.keys(DUNIA_DONGHUA), bagian = document.createElement("section");
  bagian.className = "wrap sec benda"; bagian.setAttribute("aria-labelledby", "h-benda");
  const buka = (e) => { const b = e.target.closest("[data-benda]")?.dataset.benda; if (!b) return; const [nama, aksara, kalimat, , , letak] = DUNIA_DONGHUA[b]; keCermin([b, nama, aksara, "", kalimat, letak]); };
  bagian.addEventListener("click", buka);

  if (halaman === "dunia") main.querySelector(".page-hero").after(document.getElementById("h-chars").closest("section")); // karakternya dulu, ulang tahun menyusul

  if (halaman === "vibegrid") { // kotak cari halaman ini sekaligus mencari di katalog
    const kotak = document.getElementById("search-input"); let unsur = "", penuh = false;
    kotak.placeholder = "Judul, atau unsur seperti naga";
    bagian.className = "benda";
    bagian.innerHTML = `<div class="pickrow"><span id="l-unsur">Unsur</span><div class="filters" role="group" aria-labelledby="l-unsur">${["Semua", "Api", "Petir", "Pedang", "Naga", "Monster", "Sekte"].map((u, i) => `<button class="btn" type="button" data-unsur="${i ? u : ""}">${u}</button>`).join("")}</div></div>
      <div class="sec-head"><h2 id="h-benda">Isi dunia donghua</h2><p class="hitung" role="status"></p></div>
      <ul class="bento"></ul><button class="btn lebih" type="button"></button>`;
    document.getElementById("result-info").before(bagian);
    const daftar = bagian.querySelector(".bento"), lebih = bagian.querySelector(".lebih");
    const saring = () => {
      const kata = kotak.value.trim().toLowerCase();
      const cocok = semua.filter((b) => { const [nama, aksara, kalimat, u] = DUNIA_DONGHUA[b]; return (!unsur || u.split(" ").includes(unsur)) && `${nama} ${aksara} ${kalimat} ${u}`.toLowerCase().includes(kata); });
      daftar.innerHTML = cocok.slice(0, penuh ? undefined : 10).map(kartu).join("");
      lebih.hidden = penuh || cocok.length <= 10; lebih.textContent = `Tampilkan ${cocok.length} gambar`;
      bagian.querySelector(".hitung").textContent = cocok.length ? `${cocok.length} gambar. Klik untuk lihat besar.` : "Tidak ada gambar yang cocok. Judulnya cek di bawah.";
      bagian.querySelectorAll("[data-unsur]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.unsur === unsur));
    };
    const pilih = (u) => { unsur = u; penuh = false; saring(); };
    kotak.addEventListener("input", saring); document.getElementById("clear").addEventListener("click", () => setTimeout(saring));
    lebih.addEventListener("click", () => { penuh = true; saring(); daftar.children[10]?.firstChild.focus({ preventScroll: true }); });
    bagian.addEventListener("click", (e) => { const b = e.target.closest("[data-unsur]"); if (b) pilih(b.dataset.unsur); });
    document.addEventListener("click", (e) => { const b = e.target.closest(".pilihan [data-ke]"); if (b) pilih(b.textContent); }); // pilihan unsur di atas ikut menyaring
    pilih("");
  }

  if (halaman === "koleksi") {
    const folder = [["sekte", "Sekte & Istana", "Semua tempat megah, termasuk yang melayang."], ["skill", "Pertarungan & Skill", "Pedang, api, dan petir tribulasi."], ["monster", "Monster & Roh", "Naga, phoenix, rubah, dan satu yang tinggal tulang."]];
    const isi = (k) => semua.filter((b) => DUNIA_DONGHUA[b][4] === k);
    bagian.innerHTML = `<div class="sec-head"><h2 id="h-benda">Folder tema</h2><p>Isi dunia donghua, sudah dikelompokkan.</p></div>
      <div class="folder" role="group" aria-label="Pilih folder">${folder.map(([k, nama, ket]) => `<button type="button" data-folder="${k}" aria-pressed="false"><span class="tumpuk">${isi(k).slice(0, 3).map((b) => `<img src="${kecil(b)}" alt="" loading="lazy" decoding="async">`).join("")}</span><b>${nama}</b><small>${ket}</small><i>${isi(k).length} gambar</i></button>`).join("")}</div>
      <ul class="bento" aria-live="polite"></ul>`;
    main.append(bagian);
    const pilih = (k) => { bagian.querySelectorAll("[data-folder]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.folder === k)); bagian.querySelector(".bento").innerHTML = isi(k).map(kartu).join(""); };
    bagian.addEventListener("click", (e) => { const b = e.target.closest("[data-folder]"); if (b) pilih(b.dataset.folder); });
    pilih("sekte");
  }
}
