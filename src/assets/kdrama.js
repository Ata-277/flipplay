// Dunia K-drama: surealis. Dimuat setelah slides.js.
// Tiap halaman punya satu adegan 3D (gambar di assets/kdrama, dirender dengan Blender) yang berlubang di bagian layarnya. Lubangnya diisi adegan drama.
// Yang nonton tidak kelihatan, cuma sepatu dan payungnya. Hujannya turun di bawah payung saja.
if (world === "k_drama" && document.querySelector("#hero-bg:not(.auth *)")) {
  // Satu drama biasanya 16 episode, jadi tangganya 16 anak
  const EPISODES = [
    "Tabrakan di depan kantor, kopinya tumpah.", "Baru episode dua, udah nangis.", "Payungnya cuma satu, pasti sengaja.", "Ternyata dia bos barunya.",
    "Makan ramyeon malam-malam itu kode.", "Dia sakit, yang jagain malah ketiduran.", "Second lead-nya kasihan banget.", "Akhirnya ciuman, kameranya muter tiga kali.",
    "Mantannya balik dari luar negeri.", "Ibunya datang bawa amplop.", "Ternyata mereka udah ketemu waktu kecil.", "Lagi bahagia-bahagianya, malah jadi curiga.",
    "Kecelakaan, terus hilang ingatan.", "Putus, katanya demi kebaikan dia.", "Satu tahun kemudian.", "Tamat. Habis ini nonton apa?",
  ];
  // Letak lubang layar, kaki penonton, dan tepi payung di tiap gambar, dalam persen. Dihitung oleh skrip render
  const LETAK = /*LETAK*/{"beranda":{"rasio":1.7778,"lubang":{"--kiri":63.91,"--atas":18.54,"--lebar":28.07,"--tinggi":23.64},"langkah":[[4.99,87.06],[8.5,84.25],[12.0,81.43],[15.51,78.62],[19.02,75.8],[22.53,72.99],[26.04,70.17],[29.54,67.36],[33.05,64.54],[36.56,61.73],[40.07,58.91],[43.57,56.1],[47.08,53.28],[50.59,50.47],[54.1,47.65],[57.61,44.84]],"payung":{"--lebar":21.44,"--tinggi":26.85,"--jangkar-x":27.27,"--jangkar-y":89.68},"hujan":{"--kiri":8.18,"--atas":25.16,"--lebar":38.18,"--tinggi":64.52}},"beranda-hp":{"rasio":0.8182,"lubang":{"--kiri":7.07,"--atas":14.74,"--lebar":71.01,"--tinggi":30.61},"langkah":[[9.66,85.35],[14.63,82.73],[19.6,80.11],[24.58,77.5],[29.55,74.88],[34.52,72.27],[39.49,69.65],[44.47,67.04],[49.44,64.42],[54.41,61.81],[59.39,59.19],[64.36,56.57],[69.33,53.96],[74.3,51.34],[79.28,48.73],[84.25,46.11]],"payung":{"--lebar":39.07,"--tinggi":22.52,"--jangkar-x":27.27,"--jangkar-y":89.68},"hujan":{"--kiri":9.71,"--atas":28.71,"--lebar":35.13,"--tinggi":60.97}},"dunia":{"lubang":{"--kiri":59.51,"--atas":37.84,"--lebar":25.44,"--tinggi":34.36},"hujan":{"--kiri":37.44,"--atas":64.38,"--lebar":8.82,"--tinggi":22.48}},"galeri":{"lubang":{"--kiri":54.32,"--atas":32.9,"--lebar":30.1,"--tinggi":33.44},"hujan":{"--kiri":31.77,"--atas":58.65,"--lebar":8.82,"--tinggi":22.48}},"jurnal":{"lubang":{"--kiri":54.16,"--atas":31.8,"--lebar":30.54,"--tinggi":38.1},"hujan":{"--kiri":35.47,"--atas":64.38,"--lebar":8.82,"--tinggi":22.48}},"vibegrid":{"lubang":{"--kiri":54.41,"--atas":42.77,"--lebar":31.82,"--tinggi":28.37},"hujan":{"--kiri":37.44,"--atas":64.38,"--lebar":8.82,"--tinggi":22.48}},"koleksi":{"lubang":{"--kiri":57.38,"--atas":32.9,"--lebar":25.9,"--tinggi":34.64},"hujan":{"--kiri":37.44,"--atas":64.38,"--lebar":8.82,"--tinggi":22.48}}};
  const layar = document.getElementById("hero-bg"), hero = layar.parentElement, page = layar.dataset.page;
  const berkas = (nama) => new URL(`kdrama/${nama}.webp`, document.querySelector('script[src*="kdrama.js"]').src).href;
  const pasang = (el, kotak) => { for (const [k, v] of Object.entries(kotak)) el.style.setProperty(k, v + "%"); };
  const plat = document.createElement("div"); plat.className = "plat"; plat.setAttribute("aria-hidden", "true");
  plat.innerHTML = '<div class="gambar siang"></div><div class="gambar malam"></div>';
  layar.before(plat); plat.prepend(layar);
  const gambar = (el, nama) => { el.querySelectorAll(":scope > .gambar").forEach((g) => { g.style.backgroundImage = `url("${berkas(`${nama}-${g.classList.contains("siang") ? "siang" : "malam"}`)}")`; }); };
  const HUJAN = '<i class="hujan"><i></i><i></i></i><i class="riak"></i><i class="riak"></i>';

  if (page !== "beranda") {
    const { lubang, hujan } = LETAK[page];
    gambar(plat, page); pasang(layar, lubang);
    const air = document.createElement("div"); air.className = "air"; air.innerHTML = HUJAN; pasang(air, hujan); plat.append(air);
  } else {
    const hp = matchMedia("(max-width:900px)"), payung = document.createElement("div"), takarir = document.createElement("p"), geser = document.createElement("input"), kendali = document.createElement("div");
    payung.className = "payung"; payung.innerHTML = `<div class="gambar siang"></div><div class="gambar malam"></div><div class="air">${HUJAN}</div>`;
    takarir.className = "takarir"; geser.className = "geser-payung";
    Object.assign(geser, { type: "range", min: 1, max: 16, value: 1 }); geser.setAttribute("aria-label", "Episode");
    kendali.className = "kendali"; kendali.innerHTML = '<button class="pause" type="button"></button><span>Geser payungnya di tangga</span>';
    plat.removeAttribute("aria-hidden"); plat.append(payung, takarir, geser); hero.append(kendali);
    let episode = 1, jalan = !calm, timer, milikku = null;
    const tampil = slideshow(layar, EPISODES.map((_, i) => scene(world, i)), { every: 2e9, onShow: (s) => { hero.querySelector(".credit").textContent = `Adegan: ${s.title}`; } });
    const tombol = kendali.querySelector(".pause"), label = () => { tombol.title = jalan ? "Jeda" : "Naik tangga lagi"; tombol.setAttribute("aria-label", jalan ? "Jeda payung" : "Jalankan payung"); tombol.classList.toggle("off", !jalan); };
    const taruh = () => { // posisi payung dan pegangannya di anak tangga
      const l = LETAK[hp.matches ? "beranda-hp" : "beranda"], [x, y] = l.langkah[episode - 1];
      payung.style.left = `${x}%`; payung.style.top = `${y}%`; payung.style.setProperty("--n", episode - 1);
    };
    const susun = () => {
      const l = LETAK[hp.matches ? "beranda-hp" : "beranda"], hpTag = hp.matches ? "-hp" : "", [a, b] = [l.langkah[0], l.langkah[15]];
      gambar(plat, "beranda" + hpTag); gambar(payung, "payung" + hpTag);
      pasang(layar, l.lubang); pasang(takarir, l.lubang); pasang(payung, l.payung); pasang(payung.querySelector(".air"), l.hujan);
      // Penggeser dimiringkan mengikuti tangga
      const dx = b[0] - a[0], dy = (b[1] - a[1]) / l.rasio, panjang = Math.hypot(dx, dy);
      geser.style.setProperty("--anak", `${panjang / 15}cqw`); geser.style.width = `${(panjang * 16) / 15}%`; geser.style.left = `${(a[0] + b[0]) / 2}%`; geser.style.top = `${(a[1] + b[1]) / 2}%`; geser.style.rotate = `${Math.atan2(dy, dx)}rad`;
      taruh();
    };
    const ke = (n, muat = true) => {
      episode = n; geser.value = n; taruh();
      const [judul, isi] = milikku && n === milikku.langkah ? [milikku.judul, milikku.isi] : [`Episode ${n}`, EPISODES[n - 1]];
      takarir.innerHTML = `<b>${esc(judul)}</b>${esc(isi)}`; geser.setAttribute("aria-valuetext", `${judul}. ${isi}`);
      payung.classList.remove("loncat"); payung.offsetWidth; payung.classList.add("loncat");
      if (muat) tampil(n - 1);
      clearTimeout(timer); if (jalan) timer = setTimeout(lanjut, 5000);
    };
    const lanjut = () => (document.hidden || hero.getBoundingClientRect().bottom < 80 ? (timer = setTimeout(lanjut, 1500)) : ke((episode % 16) + 1));
    const berhenti = () => { jalan = false; clearTimeout(timer); label(); };
    geser.addEventListener("input", () => { berhenti(); ke(+geser.value); });
    tombol.addEventListener("click", () => { if (jalan) return berhenti(); jalan = true; label(); ke((episode % 16) + 1); });
    hp.addEventListener("change", susun);
    susun(); label(); ke(1, false);
    // Sudah punya rak: payungnya berdiri di episode terakhir yang ditandai
    window.naikKe = (judul, progress, total) => {
      milikku = { langkah: Math.min(16, Math.max(1, Math.ceil((progress / total) * 16))), judul, isi: progress ? `Kamu di episode ${progress} dari ${total}.` : `Belum mulai, ada ${total} episode.` };
      berhenti(); ke(milikku.langkah);
    };
  }
}
