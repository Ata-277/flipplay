// Dunia C-drama (hitam putih) dan donghua (berwarna): lukisan tinta di atas air. Dimuat setelah slides.js dan donghua.js.
// Section atas menampilkan gambarnya, section di bawahnya menampilkan pantulannya terbalik. Keduanya satu kanvas, jadi selalu ganti bersamaan.
if (["c_drama", "donghua"].includes(world) && document.querySelector("#hero-bg:not(.auth *)")) {
  // [berkas, nama, aksara, kelompok, kalimat, letak tokohnya dari kiri (0 sampai 1, dipakai saat layarnya sempit)]
  const ISI = world === "donghua" ? ISI_DONGHUA : {
    beranda: { judul: "Udah sampai dinasti mana?", gambar: [
      ["tembok", "Tembok Besar", "长城", "Klasik", "Pamit jaga perbatasan. Pulangnya tiga puluh episode lagi.", 0.72],
      ["kota", "Kota Terlarang", "故宫", "Klasik", "Selirnya banyak, yang bisa dipercaya cuma satu.", 0.5],
      ["kuil", "Kuil Surga", "天坛", "Klasik", "Kaisarnya lagi berdoa. Di belakang ada yang berkhianat.", 0.42],
      ["bangau", "Menara Bangau Kuning", "黄鹤楼", "Klasik", "Janjian di menara, datangnya telat sepuluh tahun.", 0.7],
      ["mutiara", "Mutiara Timur", "东方明珠", "Modern", "Bosnya dingin, sampai liftnya macet berdua.", 0.3],
      ["sarang", "Sarang Burung", "鸟巢", "Modern", "Atletnya cedera. Pelatihnya ternyata mantan.", 0.5],
      ["menara", "Menara Shanghai", "上海中心", "Modern", "Kantornya di lantai seratus, makan malamnya mi instan.", 0.44],
    ] },
    dunia: { judul: "Eh, itu siapa yang main?", gambar: [
      ["suntzu", "Sun Tzu", "孙子", "Ahli strategi", "Penulis Seni Perang. Paling suka menang tanpa bertempur.", 0.7],
      ["zhuge", "Zhuge Liang", "诸葛亮", "Ahli strategi", "Penasihat Shu Han. Kipas bulunya nggak pernah ketinggalan.", 0.6],
      ["hanxin", "Han Xin", "韩信", "Ahli strategi", "Dulu diremehkan orang sekampung, lalu ikut mendirikan Dinasti Han.", 0.75],
      ["guanyu", "Guan Yu", "关羽", "Jenderal", "Setia sampai akhir. Goloknya lebih tinggi dari orangnya.", 0.68],
      ["lubu", "Lü Bu", "吕布", "Jenderal", "Petarung yang paling ditakuti di era Tiga Kerajaan.", 0.7],
      ["yuefei", "Yue Fei", "岳飞", "Jenderal", "Jenderal Dinasti Song. Konon janji setianya ditato di punggung.", 0.55],
      ["zhaoyun", "Zhao Yun", "赵云", "Jenderal", "Menerobos kepungan sendirian, sambil menggendong bayi tuannya.", 0.74],
      ["mulan", "Hua Mulan", "花木兰", "Legenda", "Berangkat perang menggantikan ayahnya, menyamar jadi laki-laki.", 0.82],
      ["zhengyisao", "Zheng Yi Sao", "郑一嫂", "Legenda", "Memimpin ratusan kapal bajak laut, lalu pensiun dengan selamat.", 0.78],
      ["zhenghe", "Zheng He", "郑和", "Legenda", "Laksamana Dinasti Ming. Armadanya singgah sampai Nusantara dan Afrika.", 0.8],
    ] },
    galeri: { judul: "Hari ini tayang jam berapa?", gambar: [
      ["pagi", "Pagi", "晨", "", "Episode semalam masih kepikiran.", 0.42],
      ["siang", "Siang", "午", "", "Istirahat makan cukup buat satu episode.", 0.4],
      ["sore", "Sore", "傍晚", "", "Pulang dulu, sebentar lagi ada yang tayang.", 0.5],
      ["malam", "Malam", "夜", "", "Lenteranya nyala, episode barunya keluar.", 0.42],
    ], mulai: () => { const j = new Date().getHours(); return j < 5 ? 3 : j < 11 ? 0 : j < 15 ? 1 : j < 18 ? 2 : 3; } },
    jurnal: { judul: "Habis ini nonton apa?", gambar: [
      ["gunung", "Gunung berkabut", "山", "", "Buat yang suka pendekar, sekte, dan terbang pakai pedang.", 0.42],
      ["stepa", "Padang rumput", "草原", "", "Buat yang suka putri dinikahkan ke negeri jauh.", 0.4],
      ["gurun", "Gurun", "沙漠", "", "Buat yang suka balas dendam dan perjalanan panjang.", 0.5],
      ["sungai", "Sungai", "水", "", "Buat yang suka jatuh cintanya pelan-pelan.", 0.62],
    ] },
    vibegrid: { judul: "Judulnya apa ya, lupa.", gambar: [
      ["gulungan", "Gulungan bambu", "竹简", "", "Ingat-ingat adegannya dulu, judulnya nyusul.", 0.5],
      ["aula", "Aula buku", "藏书楼", "", "Ribuan jilid, yang kamu cari pasti terselip.", 0.5],
      ["jendela", "Jendela bulan", "月窗", "", "Duduk dulu, nanti juga ingat.", 0.6],
      ["lorong", "Lorong arsip", "档案", "", "Makin ke dalam, dramanya makin lama.", 0.5],
    ] },
    koleksi: { judul: "Hari ini sampai sini dulu.", gambar: [
      ["semi", "Musim semi", "春", "", "Baru mulai, masih manis-manisnya.", 0.72],
      ["panas", "Musim panas", "夏", "", "Lagi seru, sehari bisa tiga episode.", 0.55],
      ["gugur", "Musim gugur", "秋", "", "Tinggal beberapa episode, sengaja dilama-lamain.", 0.65],
      ["dingin", "Musim dingin", "冬", "", "Udah tamat. Rasanya sepi.", 0.7],
    ], mulai: () => [3, 3, 0, 0, 0, 1, 1, 1, 2, 2, 2, 3][new Date().getMonth()] },
  };
  let jumlah; // yang bergantian otomatis hanya pilihan halaman ini
  const LAMA = 7000, GANTI = 1700; // jeda antar gambar dan lama peralihannya, dalam milidetik
  const layar = document.getElementById("hero-bg"), hero = layar.parentElement, main = hero.parentElement, { judul, gambar, mulai } = ISI[layar.dataset.page];
  const alamat = (nama) => new URL(`${world === "donghua" ? "donghua" : "cdrama"}/${nama}.webp`, document.querySelector('script[src*="cermin.js"]').src).href;
  hero.querySelector(".credit").remove(); hero.querySelector(".asli").remove(); hero.querySelector(".sub").textContent = judul;

  // Panel kaca: pilihan gambar, kalimatnya, dan tombol jeda
  const panel = hero.querySelector(".wrap"), pilihan = document.createElement("div"), kata = document.createElement("p");
  const kelompok = [...Map.groupBy(gambar.map((g, i) => ({ nama: g[1], kelompok: g[3], i })), (g) => g.kelompok)];
  pilihan.className = "pilihan"; kata.className = "kata";
  pilihan.innerHTML = kelompok.map(([nama, isi]) => `<div role="group" aria-label="${nama || "Pilih gambar"}">${nama ? `<span aria-hidden="true">${nama}</span>` : ""}<div>${isi.map((g) => `<button type="button" data-ke="${g.i}">${g.nama}</button>`).join("")}</div></div>`).join("") + '<button class="pause" type="button"></button>';
  panel.append(pilihan, kata);

  const kanvas = document.createElement("canvas"); kanvas.className = "cermin"; kanvas.setAttribute("aria-hidden", "true"); main.prepend(kanvas); layar.remove();
  // Aksaranya ikut terpantul
  const aksara = [0, 1].map((n) => { const b = document.createElement("div"); b.className = n ? "tulis pantul" : "tulis"; b.lang = "zh"; b.setAttribute("aria-hidden", "true"); b.append(document.createElement("span")); (n ? main : hero).append(b); return b; });

  const muat = new Map(), ambil = (i) => muat.get(i) ?? muat.set(i, (async () => { const m = new Image(); m.src = alamat(gambar[i][0]); await m.decode(); m.fokus = gambar[i][5] ?? 0.5; return m; })()).get(i);
  let kini = mulai?.() ?? 0, jalan = !calm, timer, tampilkan;

  const gl = kanvas.getContext("webgl", { alpha: true, antialias: false, powerPreference: "low-power" });
  if (gl) {
    const VERT = "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";
    const FRAG = `precision highp float;
uniform sampler2D A,B,N; uniform vec2 R; uniform vec3 P; uniform vec3 H,F; uniform float L,T,K,a,b,G,f,g; // H: warna bayangan, F: warna kabut
float n(vec2 u){return texture2D(N,u).r;}
// Gambar menutup lebar layar dan selalu menempel di garis air
vec2 letak(vec2 p,float r,float x){float h=max(R.x/r,L),w=h*r;return vec2((p.x+clamp(w*x-R.x*.5,0.,w-R.x))/w,1.-(L-p.y)/h);}
void main(){
  vec2 s=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y),p=s; float d=s.y-L,air=step(0.,d),k=max(d,0.)/L;
  // Bawah garis air: dibalik, lalu digoyang riak dan mouse
  float g0=n(vec2(s.x*.0011+T*.008,s.y*.0065-T*.022))-.5, m=distance(s*vec2(1.,2.1),P.xy*vec2(1.,2.1));
  float r=sin(m*.075-T*5.)*exp(-m*.010)*P.z*8.;
  p.y=mix(s.y,L-d+g0*18.*k+r,air); p.x+=air*(g0*(5.+34.*k)+sin(s.y*.085+T*1.4)*(.6+3.5*k)+r); p.y=clamp(p.y,0.,L-.5);
  // Peralihan: gambar baru merembes seperti tinta di kertas basah
  float t=n(p/1100.)*.62+n(p/300.+.3)*.38, q=smoothstep(t-.17,t+.03,K*1.3-.14), tepi=(1.-abs(q*2.-1.))*step(.001,K);
  vec3 c=mix(mix(texture2D(A,letak(p,a,f)).rgb,texture2D(B,letak(p,b,g)).rgb,q),H,tepi*.8);
  // Kabut di dekat garis air, tersibak di sekitar mouse
  float kabut=smoothstep(.42,.78,n(vec2(s.x*.0008+T*.007,p.y*.0019)))*smoothstep(.42,.98,p.y/L)*.7*mix(1.,smoothstep(40.,320.,distance(s,P.xy)),min(1.,P.z*1.4));
  c=mix(c,F,kabut);
  c=mix(c,H,smoothstep(.40,1.,1.-p.y/L)*.93);                 // bayangan: dari atas ke bawah, di pantulan dari bawah ke atas
  c*=1.-air*.13; c*=G;
  float garis=smoothstep(5.,.5,abs(d+(n(vec2(s.x*.004,.2))-.5)*10.)); c=mix(c,H+.06+n(s*.02)*.42,garis*.85);
  float habis=smoothstep(.80,1.,s.y/R.y), al=1.-smoothstep(-.03,.05,habis*1.12-n(s*vec2(.0016,.0035))*.75-n(s*.009)*.3-.04);
  gl_FragColor=vec4(c*al,al);
}`;
    const prog = gl.createProgram();
    [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]].forEach(([jenis, kode]) => { const s = gl.createShader(jenis); gl.shaderSource(s, kode); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s)); gl.attachShader(prog, s); });
    gl.linkProgram(prog); gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(gl.getAttribLocation(prog, "p"), 2, gl.FLOAT, false, 0, 0);
    const u = (nama) => gl.getUniformLocation(prog, nama), U = Object.fromEntries([..."ABNRPLTKabGfgHF"].map((x) => [x, u(x)]));
    const tekstur = (unit, isi, ulang) => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); const w = ulang ? gl.REPEAT : gl.CLAMP_TO_EDGE; [[gl.TEXTURE_WRAP_S, w], [gl.TEXTURE_WRAP_T, w], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]].forEach(([x, y]) => gl.texParameteri(gl.TEXTURE_2D, x, y)); isi(); return t; };
    // Derau yang tepinya menyambung, dipakai untuk riak, kabut, dan rembesan tinta
    const D = 256, derau = new Uint8Array(D * D * 4), kisi = [8, 16, 32, 64].map((f) => ({ f, v: Float32Array.from({ length: f * f }, Math.random) })), halus = (x) => x * x * (3 - 2 * x);
    for (let y = 0; y < D; y++) for (let x = 0; x < D; x++) {
      let v = 0, bobot = 0.5;
      for (const { f, v: k } of kisi) { const X = (x / D) * f, Y = (y / D) * f, i = X | 0, j = Y | 0, fx = halus(X - i), fy = halus(Y - j), at = (p, q) => k[(q % f) * f + (p % f)]; v += bobot * ((at(i, j) * (1 - fx) + at(i + 1, j) * fx) * (1 - fy) + (at(i, j + 1) * (1 - fx) + at(i + 1, j + 1) * fx) * fy); bobot /= 2; }
      derau.fill(Math.min(255, v * 272), (y * D + x) * 4, (y * D + x) * 4 + 4);
    }
    tekstur(2, () => gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, D, D, 0, gl.RGBA, gl.UNSIGNED_BYTE, derau), true);
    const kosong = () => gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([200, 204, 205, 255]));
    tekstur(0, kosong); tekstur(1, kosong); gl.uniform1i(U.A, 0); gl.uniform1i(U.B, 1); gl.uniform1i(U.N, 2); gl.uniform3f(U.H, ...(world === "donghua" ? [0.035, 0.03, 0.09] : [0, 0, 0])); gl.uniform3f(U.F, ...(world === "donghua" ? [0.93, 0.94, 0.98] : [0.935, 0.95, 0.96])); gl.uniform1f(U.a, 1.75); gl.uniform1f(U.b, 1.75);
    const isi = (unit, m) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, m); gl.uniform1f(unit ? U.b : U.a, m.naturalWidth / m.naturalHeight); gl.uniform1f(unit ? U.g : U.f, m.fokus); };

    let skala = 1, akhir = null, mulaiGanti = 0, antre = null, mouse = [0, 0, 0], sasaran = 0, dulu = 0, bingkai = 0, lihat = true;
    const gambarkan = (kiniMs) => {
      bingkai = 0;
      if (kiniMs - dulu < 32 && !calm) return void (bingkai = requestAnimationFrame(gambarkan)); // 30 gambar per detik cukup untuk kabut
      dulu = kiniMs; mouse[2] += (sasaran - mouse[2]) * 0.08;
      let K = mulaiGanti ? Math.min(1, (kiniMs - mulaiGanti) / GANTI) : 0;
      if (K >= 1 || (K && calm)) { isi(0, akhir); mulaiGanti = 0; K = 0; if (antre) { const m = antre; antre = null; tampilkan(m); } }
      gl.uniform1f(U.K, K * K * (3 - 2 * K)); gl.uniform1f(U.T, calm ? 0 : (kiniMs / 1000) % 3600); gl.uniform3f(U.P, mouse[0] * skala, mouse[1] * skala, mouse[2]);
      gl.uniform1f(U.G, document.documentElement.dataset.theme === "dark" ? 0.66 : 1);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (lihat && (!calm || mulaiGanti)) bingkai = requestAnimationFrame(gambarkan);
    };
    const lagi = () => { if (!bingkai) bingkai = requestAnimationFrame(gambarkan); };
    tampilkan = (m) => { if (mulaiGanti) return void (antre = m); if (!akhir) { isi(0, m); isi(1, m); } else { isi(1, m); mulaiGanti = performance.now(); } akhir = m; lagi(); };
    const ukur = () => { const w = main.clientWidth, h = hero.offsetHeight; skala = Math.min(1, 1200 / w); kanvas.style.height = `${h * 2}px`; kanvas.width = w * skala; kanvas.height = h * 2 * skala; main.style.setProperty("--hero", `${h}px`); gl.viewport(0, 0, kanvas.width, kanvas.height); gl.uniform2f(U.R, kanvas.width, kanvas.height); gl.uniform1f(U.L, h * skala); lagi(); };
    new ResizeObserver(ukur).observe(hero); ukur();
    new IntersectionObserver((e) => { lihat = e.at(-1).isIntersecting; if (lihat) lagi(); }).observe(kanvas);
    new MutationObserver(lagi).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    main.addEventListener("pointermove", (e) => { if (e.pointerType !== "mouse") return; const k = kanvas.getBoundingClientRect(); mouse[0] = e.clientX - k.left; mouse[1] = e.clientY - k.top; sasaran = 1; clearTimeout(mouse.diam); mouse.diam = setTimeout(() => { sasaran = 0; }, 900); });
  } else { // tanpa WebGL: dua gambar biasa, yang bawah dibalik
    const dua = document.createElement("div"); dua.className = "cermin polos"; dua.innerHTML = "<i></i><i></i>"; kanvas.replaceWith(dua);
    const ukur = () => { main.style.setProperty("--hero", `${hero.offsetHeight}px`); dua.style.height = `${hero.offsetHeight * 2}px`; }; new ResizeObserver(ukur).observe(hero); ukur();
    tampilkan = (m) => dua.querySelectorAll("i").forEach((i) => { i.style.backgroundImage = `url("${m.src}")`; });
  }

  const jeda = pilihan.querySelector(".pause"), label = () => { jeda.title = jalan ? "Jeda pergantian gambar" : "Putar pergantian gambar"; jeda.setAttribute("aria-label", jeda.title); jeda.classList.toggle("off", !jalan); };
  const antreBerikut = () => { clearTimeout(timer); if (jalan) timer = setTimeout(() => (document.hidden || kanvasLewat() ? antreBerikut() : ke((kini + 1) % jumlah)), LAMA); };
  const kanvasLewat = () => hero.getBoundingClientRect().bottom < -hero.offsetHeight * 0.8;
  let giliran = 0; jumlah = gambar.length;
  const ke = async (i) => {
    const ini = ++giliran; kini = i;
    pilihan.querySelectorAll("[data-ke]").forEach((b) => b.setAttribute("aria-pressed", +b.dataset.ke === i));
    pilihan.scrollTo({ left: (pilihan.querySelector(`[data-ke="${i}"]`)?.offsetLeft ?? 70) - 70, behavior: calm ? "auto" : "smooth" }); // di HP pilihannya satu baris yang bisa digeser
    try { const m = await ambil(i); if (ini !== giliran) return; tampilkan(m); } catch { if (ini === giliran) antreBerikut(); return; }
    kata.textContent = gambar[i][4];
    aksara.forEach((b) => { const baru = document.createElement("span"); baru.textContent = gambar[i][2]; baru.style.setProperty("--n", gambar[i][2].length); baru.classList.toggle("tengah", gambar[i][5] > 0.76); b.append(baru); [...b.children].slice(0, -1).forEach((x) => { x.classList.add("pergi"); setTimeout(() => x.remove(), 700); }); });
    antreBerikut(); setTimeout(() => { if (jalan) ambil((i + 1) % jumlah).catch(() => {}); }, 1500);
  };
  pilihan.addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; if (b === jeda) { jalan = !jalan; label(); antreBerikut(); } else ke(+b.dataset.ke); });
  label(); ke(kini);
  // Dipakai katalog donghua: tampilkan satu gambar yang tidak ada di pilihan halaman ini
  window.keCermin = (g) => { let i = gambar.findIndex((x) => x[0] === g[0]); if (i < 0) i = gambar.push(g) - 1; ke(i); scrollTo({ top: 0, behavior: calm ? "auto" : "smooth" }); };
}
