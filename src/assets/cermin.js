// Pantulan air untuk C-drama dan donghua. Pembukanya (poster.js) digambar di separuh atas kanvas, separuh bawahnya pantulan yang beriak.
// pasangCermin(pembuka) mengembalikan fungsi tampilkan(gambar, langsung): gambar berupa kanvas seukuran pembuka, langsung = tanpa peralihan tinta
const pasangCermin = (hero) => {
  const GANTI = 1700, main = hero.parentElement, kanvas = document.createElement("canvas"); // GANTI: lama peralihannya, dalam milidetik
  kanvas.className = "cermin"; kanvas.setAttribute("aria-hidden", "true"); main.prepend(kanvas); hero.classList.add("basah");
  let tampilkan;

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
  vec3 lama=texture2D(A,letak(p,a,f)).rgb, baru=texture2D(B,letak(p,b,g)).rgb, c=mix(mix(lama,baru,q),H,tepi*.8*smoothstep(.05,.3,distance(lama,baru))); // tintanya hanya di bagian yang berubah
  // Kabut di dekat garis air, tersibak di sekitar mouse
  float kabut=smoothstep(.42,.78,n(vec2(s.x*.0008+T*.007,p.y*.0019)))*smoothstep(.42,.98,p.y/L)*.7*mix(1.,smoothstep(40.,320.,distance(s,P.xy)),min(1.,P.z*1.4));
  c=mix(c,F,kabut*air*.6);
  c=mix(c,H,air*smoothstep(.35,1.,k)*.30);                    // makin dalam makin gelap
  c*=1.-air*.13; c*=G;
  float garis=smoothstep(5.,.5,abs(d+(n(vec2(s.x*.004,.2))-.5)*10.)); c=mix(c,H+.06+n(s*.02)*.42,garis*.4);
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
    const isi = (unit, m) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, m); gl.uniform1f(unit ? U.b : U.a, m.width / m.height); gl.uniform1f(unit ? U.g : U.f, 0.5); };

    let skala = 1, akhir = null, mulaiGanti = 0, antre = null, mouse = [0, 0, 0], sasaran = 0, dulu = 0, bingkai = 0, lihat = true;
    const gambarkan = (kiniMs) => {
      bingkai = 0;
      if (kiniMs - dulu < 32 && !calm) return void (bingkai = requestAnimationFrame(gambarkan)); // 30 gambar per detik cukup untuk kabut
      dulu = kiniMs; mouse[2] += (sasaran - mouse[2]) * 0.08;
      let K = mulaiGanti ? Math.min(1, (kiniMs - mulaiGanti) / GANTI) : 0;
      if (K >= 1 || (K && calm)) { isi(0, akhir); mulaiGanti = 0; K = 0; if (antre) { const m = antre; antre = null; tampilkan(m); } }
      gl.uniform1f(U.K, K * K * (3 - 2 * K)); gl.uniform1f(U.T, calm ? 0 : (kiniMs / 1000) % 3600); gl.uniform3f(U.P, mouse[0] * skala, mouse[1] * skala, mouse[2]);
      gl.uniform1f(U.G, 1);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (lihat && (!calm || mulaiGanti)) bingkai = requestAnimationFrame(gambarkan);
    };
    const lagi = () => { if (!bingkai) bingkai = requestAnimationFrame(gambarkan); };
    tampilkan = (m, langsung) => { if (langsung) { mulaiGanti = 0; antre = null; akhir = m; isi(0, m); isi(1, m); return lagi(); } if (mulaiGanti) return void (antre = m); if (!akhir) { isi(0, m); isi(1, m); } else { isi(1, m); mulaiGanti = performance.now(); } akhir = m; lagi(); };
    const ukur = () => { const w = main.clientWidth, h = hero.offsetHeight; skala = Math.min(devicePixelRatio, 1.5, 1600 / w); kanvas.style.height = `${h * 2}px`; kanvas.width = w * skala; kanvas.height = h * 2 * skala; main.style.setProperty("--hero", `${h}px`); gl.viewport(0, 0, kanvas.width, kanvas.height); gl.uniform2f(U.R, kanvas.width, kanvas.height); gl.uniform1f(U.L, h * skala); lagi(); };
    new ResizeObserver(ukur).observe(hero); ukur();
    new IntersectionObserver((e) => { lihat = e.at(-1).isIntersecting; if (lihat) lagi(); }).observe(kanvas);
    main.addEventListener("pointermove", (e) => { if (e.pointerType !== "mouse") return; const k = kanvas.getBoundingClientRect(); mouse[0] = e.clientX - k.left; mouse[1] = e.clientY - k.top; sasaran = 1; clearTimeout(mouse.diam); mouse.diam = setTimeout(() => { sasaran = 0; }, 900); });
  } else { // tanpa WebGL: dua gambar biasa, yang bawah dibalik
    const dua = document.createElement("div"); dua.className = "cermin polos"; dua.innerHTML = "<i></i><i></i>"; kanvas.replaceWith(dua);
    const ukur = () => { main.style.setProperty("--hero", `${hero.offsetHeight}px`); dua.style.height = `${hero.offsetHeight * 2}px`; }; new ResizeObserver(ukur).observe(hero); ukur();
    tampilkan = (m) => dua.querySelectorAll("i").forEach((i) => { i.style.backgroundImage = `url("${m.toDataURL()}")`; });
  }
  return tampilkan;
};
