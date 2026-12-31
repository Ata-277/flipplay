// Dunia K-drama: buku cerita cat air. Gambarnya muncul sebagai garis tinta dulu, lalu catnya merembes masuk.
// Tiap gambar punya dua berkas di assets/kdrama: NAMA.webp (berwarna) dan garis/NAMA.webp (garis tintanya saja, putih = ada tinta).
// berkas: [nama, tulisan Korea, kalimat, unsur, folder, letak tokohnya dari kiri (0 sampai 1), warna catnya]
const DUNIA_KDRAMA = {
  bukchon: ["Desa Hanok Bukchon", "북촌", "Gangnya nanjak. Yang ngejar keburu ngos-ngosan.", "", "suasana", 0.5, "#f0a9b4"],
  namsan: ["Menara Namsan", "남산타워", "Gemboknya masih ada. Orangnya udah beda.", "Sakura", "suasana", 0.5, "#a9cf86"],
  jumunjin: ["Pantai Jumunjin", "주문진", "Niatnya cari angin, ketemunya jodoh.", "", "suasana", 0.5, "#8fcfd0"],
  istana: ["Istana Gyeongbokgung", "경복궁", "Pangerannya kabur lagi. Lewat gerbang belakang.", "", "suasana", 0.5, "#e8a35f"],
  sungaihan: ["Sungai Han", "한강", "Ayam goreng dulu, nembaknya nanti.", "Lampu", "suasana", 0.5, "#f2b3a6"],
  gang: ["Gang Tembok Batu", "돌담길", "Pulangnya sengaja lewat jalan yang jauh.", "Lampu", "suasana", 0.5, "#d9a6c2"],
  rooftop: ["Kafe Rooftop", "옥상 카페", "Kopinya udah dingin, obrolannya belum.", "Kafe Lampu", "suasana", 0.5, "#f0a884"],
  dingin: ["Si Dingin", "츤데레", "Katanya cuma kebetulan lewat. Tiap hari.", "Payung Hujan", "momen", 0.45, "#8fb9cf"],
  pejuang: ["Pejuang Kehidupan", "캔디", "Kerja sambilannya tiga, senyumnya tetap satu.", "", "momen", 0.5, "#efc65a"],
  sahabat: ["Sahabat Masa Kecil", "소꿉친구", "Suka dari SD. Ngakunya episode lima belas.", "", "momen", 0.65, "#8fd0b0"],
  pengelana: ["Roh Penjaga", "수호신", "Umurnya sembilan ratus. Nembaknya tetap gugup.", "", "momen", 0.5, "#b6a6d6"],
  joseon: ["Bintang Masa Lalu", "조선", "Hanboknya rapi, hatinya berantakan.", "Hanbok", "momen", 0.4, "#f3bcc8"],
  pagi: ["Pagi", "아침", "Embunnya belum kering, satu episode udah kelar.", "Kafe", "suasana", 0.5, "#f3dc8a"],
  siang: ["Siang", "낮", "Langitnya cerah, tokohnya lagi patah hati.", "", "suasana", 0.5, "#9fd3e6"],
  sore: ["Sore", "노을", "Cahayanya sebagus ini, pasti ada yang ngaku.", "", "suasana", 0.5, "#f3a07c"],
  malam: ["Malam", "밤", "Di kedai tenda, semua rahasia keluar.", "Lampu", "suasana", 0.5, "#8ba6d3"],
  semi: ["Musim semi", "봄", "Sakuranya gugur pas mereka papasan.", "Sakura", "suasana", 0.5, "#f6b9cc"],
  panas: ["Musim panas", "여름", "Ke pantai rame-rame, pulangnya berdua.", "", "suasana", 0.6, "#7fcfd2"],
  gugur: ["Musim gugur", "가을", "Daunnya kuning semua. Biasanya putus di sini.", "", "suasana", 0.5, "#f2cf55"],
  salju: ["Musim dingin", "겨울", "Salju pertama. Katanya harus bareng yang disuka.", "Salju Lampu", "momen", 0.25, "#e07f7c"],
  healing: ["Healing", "힐링", "Buat yang capek dan mau pindah ke desa.", "", "suasana", 0.6, "#a8d08d"],
  hujan: ["Romansa hujan", "비", "Buat yang kalau nangis maunya sekalian deras.", "Hujan Lampu", "suasana", 0.5, "#9db7d8"],
  sageuk: ["Sageuk", "사극", "Buat yang betah lihat orang rebutan takhta.", "", "suasana", 0.5, "#a5d3a6"],
  retro: ["Nostalgia 90-an", "복고", "Buat yang kangen antre telepon umum.", "", "suasana", 0.5, "#e79b76"],
  berdua: ["Payung berdua", "둘이서", "Yang bahunya basah sebelah, itu yang suka.", "Payung Hujan", "momen", 0.45, "#f5d25c"],
  halte: ["Duduk di halte", "정류장", "Busnya lewat tiga kali. Nggak ada yang naik.", "", "momen", 0.55, "#9fd8cf"],
  piknik: ["Piknik Sungai Han", "소풍", "Tikarnya kecil. Sengaja.", "", "momen", 0.55, "#f4aeb4"],
  kopi: ["Cangkir kopi", "커피", "Aman, yang ini nggak buat disiram.", "Kafe", "properti", 0.5, "#d8b08c"],
  ramyun: ["Ramyun", "라면", "Diajak mampir makan ramyun? Bukan soal ramyunnya.", "", "properti", 0.5, "#f3dc5a"],
  surat: ["Surat", "편지", "Baru dibaca pas orangnya udah naik pesawat.", "", "properti", 0.5, "#f0a0a4"],
  gembok: ["Gembok cinta", "자물쇠", "Kuncinya dibuang. Putusnya tetap bisa.", "", "properti", 0.5, "#8fd0dc"],
  payung: ["Payung transparan", "투명 우산", "Bening, jadi kelihatan siapa yang nunggu.", "Payung Hujan", "properti", 0.5, "#a9dce0"],
};
if (world === "k_drama" && document.querySelector("#hero-bg:not(.auth *)")) {
  const jam = new Date().getHours(), bulan = new Date().getMonth();
  // Tiap halaman: judulnya, lalu daftar gambar [berkas, nama lain kalau perlu, kelompok]
  const HALAMAN = {
    beranda: { judul: "Udah nangis di episode berapa?", gambar: ["bukchon", "namsan", "jumunjin", "istana", "sungaihan", "gang", "rooftop"].map((b) => [b]) },
    dunia: { judul: "Kamu tim yang mana?", gambar: ["dingin", "pejuang", "sahabat", "pengelana", "joseon"].map((b) => [b]) },
    galeri: { judul: "Hari ini tayang jam berapa?", gambar: [["pagi", "Pagi", "Waktu"], ["siang", "Siang", "Waktu"], ["sore", "Sore", "Waktu"], ["malam", "Malam", "Waktu"], ["semi", "Semi", "Musim"], ["panas", "Panas", "Musim"], ["gugur", "Gugur", "Musim"], ["salju", "Dingin", "Musim"]], mulai: jam < 5 ? 3 : jam < 11 ? 0 : jam < 15 ? 1 : jam < 18 ? 2 : 3 },
    jurnal: { judul: "Lagi pengin cerita yang gimana?", gambar: ["healing", "hujan", "sageuk", "retro"].map((b) => [b]) },
    vibegrid: { judul: "Itu lho, yang ada payungnya.", gambar: [["berdua", "Payung"], ["hujan", "Hujan"], ["pagi", "Kafe"], ["joseon", "Hanbok"], ["semi", "Sakura"], ["salju", "Salju"], ["gang", "Lampu jalan"]] },
    koleksi: { judul: "Hari ini sampai sini dulu.", gambar: [["sungaihan", "Suasana & Latar"], ["piknik", "Momen Ikonik"], ["ramyun", "Properti Kecil"]] },
  };
  const LAMA = 8000, GANTI = 3200; // jeda antar gambar dan lama melukisnya, dalam milidetik
  const layar = document.getElementById("hero-bg"), hero = layar.parentElement, halaman = layar.dataset.page, { judul, gambar, mulai = 0 } = HALAMAN[halaman];
  const alamat = (nama) => new URL(`kdrama/${nama}.webp`, document.querySelector('script[src*="kdrama.js"]').src).href;
  hero.querySelector(".credit").remove(); hero.querySelector(".asli").remove(); hero.querySelector(".sub").textContent = judul;

  // Kotak cat: tiap pilihan punya satu olesan warna dari gambarnya
  const panel = hero.querySelector(".wrap"), pilihan = document.createElement("div"), kata = document.createElement("p"), kertas = document.createElement("div"), kanvas = document.createElement("canvas"), tulisan = document.createElement("p");
  pilihan.className = "pilihan"; kata.className = "kata"; kertas.className = "lukisan"; kertas.setAttribute("aria-hidden", "true"); tulisan.className = "tangan"; tulisan.lang = "ko";
  pilihan.innerHTML = [...Map.groupBy(gambar.map((g, i) => ({ b: g[0], nama: g[1] ?? DUNIA_KDRAMA[g[0]][0], kelompok: g[2] ?? "", i })), (g) => g.kelompok)]
    .map(([nama, isi]) => `<div role="group" aria-label="${nama || "Pilih gambar"}">${nama ? `<span aria-hidden="true">${nama}</span>` : ""}<div>${isi.map((g) => `<button type="button" data-ke="${g.i}" style="--cat:${DUNIA_KDRAMA[g.b][6]}">${g.nama}</button>`).join("")}</div></div>`).join("") + '<button class="pause" type="button"></button>';
  panel.append(pilihan, kata); kertas.append(kanvas, tulisan); layar.replaceWith(kertas);

  const muat = new Map(), satu = async (src) => { const m = new Image(); m.src = src; await m.decode(); return m; };
  const ambil = (b) => muat.get(b) ?? muat.set(b, Promise.all([satu(alamat(b)), satu(alamat("garis/" + b))]).then(([warna, garis]) => ({ warna, garis, fokus: DUNIA_KDRAMA[b][5] })).catch((e) => { muat.delete(b); throw e; })).get(b);
  let lukis;

  const gl = kanvas.getContext("webgl", { alpha: true, antialias: false, powerPreference: "low-power" });
  if (gl) {
    const VERT = "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";
    const FRAG = `precision highp float;
uniform sampler2D A,B,L,N; uniform vec2 R; uniform float K,a,b,f,g,G,S; // K: jalannya lukisan 0..1, S: 1 kalau tepi kirinya memudar ke kertas, 0 kalau tepi bawahnya (HP)
float n(vec2 u){return texture2D(N,u).r;}
vec2 letak(vec2 p,float r,float x){float k=R.x/R.y;return k>r?vec2(p.x,(p.y-.5)*r/k+.5):vec2(clamp(x-.5*k/r,0.,1.-k/r)+p.x*k/r,p.y);}
void main(){
  vec2 p=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y)/R, s=p*R/max(R.x,R.y);
  float kasar=n(s*.9)*.6+n(s*3.1+.2)*.28+n(s*9.)*.12;
  // Tepi cat: tidak rata, berhenti sebelum tepi kertas
  float jarak=mix(min(1.-p.y,min(p.x,1.-p.x)+.05),min(p.x*.62,min(1.-p.y,p.y+.10)),S), jauh=jarak-.02-(kasar-.36)*.26, tepi=smoothstep(.0,.012,jauh);
  vec3 lama=texture2D(A,letak(p,a,f)).rgb, baru=texture2D(B,letak(p,b,g)).rgb; float garis=texture2D(L,letak(p,b,g)).r;
  float hilang=smoothstep(0.,.34,K*1.5-kasar*.5);                                        // gambar lama mengering dan pudar
  float tarik=smoothstep(0.,.10,(K-.10)*2.3-(p.x*.55+p.y*.25+kasar*.35));                // garis tinta ditarik dari kiri atas
  float basah=smoothstep(0.,.16,(K-.36)*1.95-(1.-kasar)*.72-distance(p,vec2(.55,.5))*.34);  // cat merembes dari tengah
  basah=mix(basah,1.,step(1.,K));
  vec3 c=mix(lama,vec3(1.),hilang);
  c=mix(c,vec3(.29,.23,.2),garis*tarik*(1.-basah)*.9);
  c=mix(c,baru,basah);
  c=mix(c,baru*baru,basah*(1.-basah)*2.2*step(K,.999));   // tepi cat yang masih basah lebih pekat
  c=mix(c,c*c,(1.-smoothstep(.0,.02,jauh))*.6);           // pigmen mengumpul di pinggir
  c*=G; gl_FragColor=vec4(c*tepi,tepi);
}`;
    const prog = gl.createProgram();
    [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]].forEach(([jenis, kode]) => { const s = gl.createShader(jenis); gl.shaderSource(s, kode); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s)); gl.attachShader(prog, s); });
    gl.linkProgram(prog); gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(gl.getAttribLocation(prog, "p"), 2, gl.FLOAT, false, 0, 0);
    const U = Object.fromEntries([..."ABLNRKabfgGS"].map((x) => [x, gl.getUniformLocation(prog, x)]));
    const isi = (unit, m) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, m); };
    [0, 1, 2, 3].forEach((unit) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); const w = unit === 3 ? gl.REPEAT : gl.CLAMP_TO_EDGE; [[gl.TEXTURE_WRAP_S, w], [gl.TEXTURE_WRAP_T, w], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]].forEach(([x, y]) => gl.texParameteri(gl.TEXTURE_2D, x, y)); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([255, 255, 255, 255])); });
    "ABLN".split("").forEach((x, i) => gl.uniform1i(U[x], i)); gl.uniform1f(U.a, 1.46);
    // Derau yang tepinya menyambung, untuk tepi cat dan rembesannya
    const D = 256, derau = new Uint8Array(D * D * 4), kisi = [4, 8, 16, 32, 64].map((k) => ({ k, v: Float32Array.from({ length: k * k }, Math.random) })), halus = (x) => x * x * (3 - 2 * x);
    for (let y = 0; y < D; y++) for (let x = 0; x < D; x++) {
      let v = 0, bobot = 0.5;
      for (const { k, v: t } of kisi) { const X = (x / D) * k, Y = (y / D) * k, i = X | 0, j = Y | 0, fx = halus(X - i), fy = halus(Y - j), at = (p, q) => t[(q % k) * k + (p % k)]; v += bobot * ((at(i, j) * (1 - fx) + at(i + 1, j) * fx) * (1 - fy) + (at(i, j + 1) * (1 - fx) + at(i + 1, j + 1) * fx) * fy); bobot /= 2; }
      derau.fill(Math.min(255, v * 262), (y * D + x) * 4, (y * D + x) * 4 + 4);
    }
    gl.activeTexture(gl.TEXTURE3); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, D, D, 0, gl.RGBA, gl.UNSIGNED_BYTE, derau);

    let kini = null, awal = 0, antre = null, bingkai = 0;
    const gambarkan = (t) => {
      bingkai = 0;
      const k = !awal ? 1 : calm ? 1 : Math.min(1, (t - awal) / GANTI);
      gl.uniform1f(U.K, k); gl.uniform1f(U.G, document.documentElement.dataset.theme === "dark" ? 0.8 : 1);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (k < 1) bingkai = requestAnimationFrame(gambarkan);
      else if (awal) { awal = 0; if (antre) { const m = antre; antre = null; lukis(m); } }
    };
    const lagi = () => { if (!bingkai) bingkai = requestAnimationFrame(gambarkan); };
    lukis = (m) => {
      if (awal) return void (antre = m); // selesaikan dulu yang sedang dilukis
      if (kini) { isi(0, kini.warna); gl.uniform1f(U.a, kini.warna.naturalWidth / kini.warna.naturalHeight); gl.uniform1f(U.f, kini.fokus); }
      isi(1, m.warna); isi(2, m.garis); gl.uniform1f(U.b, m.warna.naturalWidth / m.warna.naturalHeight); gl.uniform1f(U.g, m.fokus);
      kini = m; awal = performance.now(); lagi();
    };
    new ResizeObserver(() => { const w = kertas.clientWidth, h = kertas.clientHeight, r = Math.min(devicePixelRatio, 1400 / w); if (!w) return; kanvas.width = w * r; kanvas.height = h * r; gl.viewport(0, 0, kanvas.width, kanvas.height); gl.uniform2f(U.R, kanvas.width, kanvas.height); gl.uniform1f(U.S, innerWidth > 900 ? 1 : 0); lagi(); }).observe(kertas);
    new MutationObserver(lagi).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  } else { // tanpa WebGL: gambar biasa
    kanvas.remove(); kertas.classList.add("polos"); lukis = (m) => { kertas.style.backgroundImage = `url("${m.warna.src}")`; };
  }

  let kini = mulai, jalan = !calm, giliran = 0, timer; const jumlah = gambar.length;
  const jeda = pilihan.querySelector(".pause"), label = () => { jeda.title = jalan ? "Jeda pergantian gambar" : "Putar pergantian gambar"; jeda.setAttribute("aria-label", jeda.title); jeda.classList.toggle("off", !jalan); };
  const berikut = () => { clearTimeout(timer); if (jalan) timer = setTimeout(() => (document.hidden || hero.getBoundingClientRect().bottom < 0 ? berikut() : ke((kini + 1) % jumlah)), LAMA); };
  const ke = async (i, b = gambar[i][0]) => {
    const ini = ++giliran, [, korea, kalimat, , , , cat] = DUNIA_KDRAMA[b]; kini = i;
    pilihan.querySelectorAll("[data-ke]").forEach((x) => x.setAttribute("aria-pressed", +x.dataset.ke === i && gambar[i][0] === b));
    pilihan.scrollTo({ left: pilihan.querySelector(`[data-ke="${i}"]`).offsetLeft - 60, behavior: calm ? "auto" : "smooth" }); // di HP pilihannya satu baris yang bisa digeser
    try { const m = await ambil(b); if (ini !== giliran) return; lukis(m); } catch { if (ini === giliran) berikut(); return; }
    kata.textContent = kalimat; tulisan.textContent = korea; tulisan.style.animation = "none"; tulisan.offsetWidth; tulisan.style.animation = "";
    document.documentElement.style.setProperty("--cat", cat); // olesan di belakang judul bagian ikut warna gambarnya
    berikut(); setTimeout(() => { if (jalan) ambil(gambar[(i + 1) % jumlah][0]).catch(() => {}); }, 1500);
  };
  pilihan.addEventListener("click", (e) => { const x = e.target.closest("button"); if (!x) return; if (x === jeda) { jalan = !jalan; label(); berikut(); } else ke(+x.dataset.ke); });
  label(); ke(kini);

  if (typeof pasangKatalog === "function") pasangKatalog({
    halaman, benda: DUNIA_KDRAMA, map: "kdrama", lang: "ko", judul: "Isi buku ceritanya", ket: "Isi buku cerita K-drama, sudah dikelompokkan.", contoh: "payung",
    unsur: [["Payung", "Payung"], ["Hujan", "Hujan"], ["Kafe", "Kafe"], ["Hanbok", "Hanbok"], ["Sakura", "Sakura"], ["Salju", "Salju"], ["Lampu", "Lampu jalan"]],
    folder: [["suasana", "Suasana & Latar", "Jalanan, kafe, pantai, dan semua yang enak dilihat."], ["momen", "Momen Ikonik", "Payung berdua, nunggu bus, dan orang-orangnya."], ["properti", "Properti Kecil", "Kopi, ramyun, surat, gembok, dan payung bening."]],
    buka: (b) => { ke(kini, b); scrollTo({ top: 0, behavior: calm ? "auto" : "smooth" }); },
  });
}
