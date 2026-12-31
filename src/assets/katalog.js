// Katalog gambar di halaman Cari dan folder tema di Koleksi. Dipakai dunia donghua dan K-drama.
// benda: { berkas: [nama, aksara, kalimat, unsur dipisah spasi, folder] }, unsur: [[kunci, tulisan]], folder: [[kunci, nama, keterangan]], buka(berkas): tampilkan besar di atas
const pasangKatalog = ({ halaman, benda, map, lang, judul, ket, contoh, unsur, folder, buka }) => {
  const main = document.querySelector("main");
  const kecil = (b) => `assets/${map}/kecil/${b}.webp`;
  const kartu = (b) => { const [nama, aksara, kalimat] = benda[b]; return `<li><button type="button" data-benda="${b}"><img src="${kecil(b)}" alt="" loading="lazy" decoding="async"><span lang="${lang}" aria-hidden="true">${aksara}</span><b>${nama}</b><small>${kalimat}</small></button></li>`; };
  const semua = Object.keys(benda), bagian = document.createElement("section");
  bagian.className = "wrap sec benda"; bagian.setAttribute("aria-labelledby", "h-benda");
  bagian.addEventListener("click", (e) => { const b = e.target.closest("[data-benda]")?.dataset.benda; if (b) buka(b); });

  if (halaman === "vibegrid") { // kotak cari halaman ini sekaligus mencari di katalog
    const kotak = document.getElementById("search-input"); let pilihan = "", penuh = false;
    kotak.placeholder = `Judul, atau unsur seperti ${contoh}`;
    bagian.className = "benda";
    bagian.innerHTML = `<div class="pickrow"><span id="l-unsur">Unsur</span><div class="filters" role="group" aria-labelledby="l-unsur">${[["", "Semua"], ...unsur].map(([k, t]) => `<button class="btn" type="button" data-unsur="${k}">${t}</button>`).join("")}</div></div>
      <div class="sec-head"><h2 id="h-benda">${judul}</h2><p class="hitung" role="status"></p></div>
      <ul class="bento"></ul><button class="btn lebih" type="button"></button>`;
    document.getElementById("result-info").before(bagian);
    const daftar = bagian.querySelector(".bento"), lebih = bagian.querySelector(".lebih");
    const saring = () => {
      const kata = kotak.value.trim().toLowerCase();
      const cocok = semua.filter((b) => { const [nama, aksara, kalimat, u] = benda[b]; return (!pilihan || u.split(" ").includes(pilihan)) && `${nama} ${aksara} ${kalimat} ${u}`.toLowerCase().includes(kata); });
      daftar.innerHTML = cocok.slice(0, penuh ? undefined : 10).map(kartu).join("");
      lebih.hidden = penuh || cocok.length <= 10; lebih.textContent = `Tampilkan ${cocok.length} gambar`;
      bagian.querySelector(".hitung").textContent = cocok.length ? `${cocok.length} gambar. Klik untuk lihat besar.` : "Tidak ada gambar yang cocok. Judulnya cek di bawah.";
      bagian.querySelectorAll("[data-unsur]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.unsur === pilihan));
    };
    const pilih = (u) => { pilihan = u; penuh = false; saring(); };
    kotak.addEventListener("input", saring); document.getElementById("clear").addEventListener("click", () => setTimeout(saring));
    lebih.addEventListener("click", () => { penuh = true; saring(); daftar.children[10]?.firstChild.focus({ preventScroll: true }); });
    bagian.addEventListener("click", (e) => { const b = e.target.closest("[data-unsur]"); if (b) pilih(b.dataset.unsur); });
    document.addEventListener("click", (e) => { const b = e.target.closest(".pilihan [data-ke]"); if (b) pilih(unsur.find(([, t]) => t === b.textContent)[0]); }); // pilihan unsur di atas ikut menyaring
    pilih("");
  }

  if (halaman === "koleksi") {
    const isi = (k) => semua.filter((b) => benda[b][4] === k);
    bagian.innerHTML = `<div class="sec-head"><h2 id="h-benda">Folder tema</h2><p>${ket}</p></div>
      <div class="folder" role="group" aria-label="Pilih folder">${folder.map(([k, nama, isinya]) => `<button type="button" data-folder="${k}" aria-pressed="false"><span class="tumpuk">${isi(k).slice(0, 3).map((b) => `<img src="${kecil(b)}" alt="" loading="lazy" decoding="async">`).join("")}</span><b>${nama}</b><small>${isinya}</small><i>${isi(k).length} gambar</i></button>`).join("")}</div>
      <ul class="bento" aria-live="polite"></ul>`;
    main.append(bagian);
    const pilih = (k) => { bagian.querySelectorAll("[data-folder]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.folder === k)); bagian.querySelector(".bento").innerHTML = isi(k).map(kartu).join(""); };
    bagian.addEventListener("click", (e) => { const b = e.target.closest("[data-folder]"); if (b) pilih(b.dataset.folder); });
    pilih(folder[0][0]);
  }
};
