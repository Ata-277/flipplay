// Banner Beranda: sapuan kuas tinta membuka gambar hitam-putih (manga) menjadi berwarna (anime).
// Kuas menyapu sendiri tiap banner berganti, dan mengikuti mouse. Tintanya mengering lagi setelah beberapa detik.
const inkHero = (hero, canvas) => {
  if (calm) return () => {}; // pengguna yang meminta sedikit gerakan tetap melihat banner biasa
  const ctx = canvas.getContext("2d"), LIFE = 5000, MAX = 150;
  let img = null, marks = [], last = null, frame = 0, seen = true;

  // Bulu kuas: titik-titik tidak rata, jadi tepinya kasar seperti tinta asli
  const brushes = Array.from({ length: 5 }, () => {
    const c = document.createElement("canvas"); c.width = c.height = 200;
    const b = c.getContext("2d");
    for (let i = 0; i < 90; i++) {
      const a = Math.random() * 7, r = Math.sqrt(Math.random()) * 84, s = 4 + Math.random() * (r > 62 ? 7 : 24);
      b.globalAlpha = r > 62 ? 0.55 : 0.9;
      b.beginPath(); b.ellipse(100 + Math.cos(a) * r, 100 + Math.sin(a) * r * 0.8, s * 1.5, s * 0.7, Math.random() * 0.6 - 0.3, 0, 7); b.fill();
    }
    return c;
  });

  // Setengah resolusi: cukup tajam untuk tinta dan ringan digambar
  const fit = () => { canvas.width = Math.round(hero.clientWidth / 2); canvas.height = Math.round(hero.clientHeight / 2); };
  const add = (x, y, size, angle = 0) => {
    marks.push({ x: x / 2, y: y / 2, size: (size / 2) * (0.85 + Math.random() * 0.3), angle, at: performance.now(), brush: brushes[Math.floor(Math.random() * brushes.length)] });
    if (marks.length > MAX) marks.shift();
    if (!frame) frame = requestAnimationFrame(draw);
  };

  const draw = (now) => {
    const { width: w, height: h } = canvas;
    marks = marks.filter((m) => now - m.at < LIFE);
    ctx.globalCompositeOperation = "source-over";
    ctx.clearRect(0, 0, w, h);
    if (!marks.length || !img || !seen) { frame = 0; return; }
    for (const m of marks) {
      const age = (now - m.at) / LIFE, grow = 0.6 + 0.4 * (1 - (1 - Math.min(1, age * 12)) ** 3);
      ctx.globalAlpha = age < 0.7 ? 1 : 1 - (age - 0.7) / 0.3;
      ctx.setTransform(1, 0, 0, 1, m.x, m.y); ctx.rotate(m.angle);
      const s = m.size * grow; ctx.drawImage(m.brush, -s / 2, -s / 2, s, s);
    }
    // Gambar berwarna hanya mengisi bekas kuas. Posisinya sama dengan background center/cover di bawahnya
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-in";
    const k = Math.max(w / img.naturalWidth, h / img.naturalHeight), iw = img.naturalWidth * k, ih = img.naturalHeight * k;
    ctx.drawImage(img, (w - iw) / 2, (h - ih) / 2, iw, ih);
    frame = requestAnimationFrame(draw);
  };

  // Satu sapuan bergelombang melintasi sisi gambar
  const sweep = () => {
    const W = hero.clientWidth, H = hero.clientHeight, narrow = W < 900;
    const x0 = narrow ? W * 0.05 : W * 0.46, x1 = W * 0.98, y0 = narrow ? H * 0.3 : H * 0.62, amp = H * (narrow ? 0.12 : 0.24), size = Math.min(W * 0.4, H * (narrow ? 0.26 : 0.42)), start = performance.now(), mine = img;
    let done = 0;
    const step = (now) => {
      if (img !== mine || !seen) return;
      const t = Math.min(1, (now - start) / 1100), e = 1 - (1 - t) ** 3, target = Math.round(e * 34);
      for (; done < target; done++) {
        const p = done / 33;
        add(x0 + (x1 - x0) * p, y0 - Math.sin(p * Math.PI * 1.5) * amp, size, -0.5 + p * 0.6);
      }
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  if (matchMedia("(hover: hover) and (pointer: fine)").matches) hero.addEventListener("pointermove", (e) => {
    const r = hero.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    if (last && Math.hypot(x - last.x, y - last.y) < 26) return;
    add(x, y, 230, last ? Math.atan2(y - last.y, x - last.x) : 0);
    last = { x, y };
  });
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; }).observe(hero);
  addEventListener("resize", fit);
  fit();

  // Dipanggil tiap banner baru tampil
  return (url) => {
    marks = [];
    const next = new Image();
    next.onload = () => { img = next; setTimeout(() => { if (img === next) sweep(); }, 500); };
    next.src = url;
  };
};
