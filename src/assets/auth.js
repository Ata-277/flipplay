// Login, token, dan role untuk semua halaman. Dimuat setelah config.js (alamat API) dan common.js.
// Petunjuk teknis hanya muncul kalau webnya dibuka dari laptop sendiri
const SERVER_HINT = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) ? " Di laptop ini: nyalakan MySQL di Laragon dan php artisan serve." : "";
const NO_SERVER = `Server FlipPlay tidak menjawab. Coba beberapa menit lagi.${SERVER_HINT}`;
const roleLabel = { user: "Pengunjung", creator: "Admin" };

// [JWT] Modul 6 (2.1 Login dan Menyimpan Token): token dan role disimpan di satu tempat saja
// "Tetap masuk" dicentang: localStorage, tetap masuk walau tab ditutup. Tidak dicentang: sessionStorage, hilang bersama tab
const auth = {
  get store() { return localStorage.getItem("flipplay_token") ? localStorage : sessionStorage; },
  get token() { return this.store.getItem("flipplay_token"); },
  get role() { return this.store.getItem("flipplay_role"); },
  save(token, role, remember) {
    this.clear();
    const store = remember ? localStorage : sessionStorage;
    const write = () => { store.setItem("flipplay_token", token); store.setItem("flipplay_role", role); };
    try { write(); } catch { // penyimpanan penuh oleh cache AniList
      Object.keys(sessionStorage).filter((k) => k.startsWith("anilist:")).forEach((k) => sessionStorage.removeItem(k));
      write();
    }
  },
  clear() { [localStorage, sessionStorage].forEach((s) => { s.removeItem("flipplay_token"); s.removeItem("flipplay_role"); }); },
  // Waktu habis dibaca dari isi token. Token rusak dianggap belum habis, biar server yang menolak
  get expired() {
    try { return Date.now() >= JSON.parse(atob(this.token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/"))).exp * 1000; }
    catch { return false; }
  },
};

// Pesan yang dibawa ke halaman berikutnya
const goTo = (page, message) => { if (message) sessionStorage.setItem("flash", message); location.replace(page); };
// Admin bekerja di halaman Admin, pengunjung di raknya
const homePage = () => (auth.role === "creator" ? "admin.html" : "koleksi.html");
const takeFlash = () => { const m = sessionStorage.getItem("flash"); sessionStorage.removeItem("flash"); return m; };

const endSession = () => { auth.clear(); goTo("login.html", "Sesi berakhir. Masuk lagi buat lanjut."); };
// [JWT] Modul 6 (2.4 Token Kedaluwarsa): keluar sendiri begitu waktunya habis, walau halaman didiamkan
setInterval(() => { if (auth.token && auth.expired) endSession(); }, 10000);

// [BEARER TOKEN] Modul 6 (2.2 Melampirkan Token): semua request ke API lewat sini, token ikut otomatis
const api = async (path, options = {}) => {
  const token = auth.token;
  const res = await fetch(API_BASE_URL + path, {
    ...options,
    // FormData (upload file): Content-Type diisi browser sendiri
    headers: { Accept: "application/json", ...(options.body instanceof FormData ? {} : { "Content-Type": "application/json" }), ...(token ? { Authorization: `Bearer ${token}` } : {}), ...(options.headers || {}) },
  });
  // [JWT] Modul 6 (2.4 Token Kedaluwarsa): 401 berarti token habis atau hilang, kecuali saat login (password salah)
  if (res.status === 401 && path !== "/auth/login") {
    endSession();
    return new Promise(() => {}); // halaman sedang pindah, jangan lanjutkan kode pemanggil
  }
  // 500: jangan tampilkan pesan teknis (misalnya error SQL) ke pengguna
  const body = res.status >= 500 ? { message: `Server FlipPlay bermasalah. Coba beberapa menit lagi.${SERVER_HINT}` }
    : res.status === 204 ? null : await res.json().catch(() => null);
  if (res.ok && options.method && path.startsWith("/creator-studio")) Object.keys(localStorage).filter((k) => k.startsWith("api:")).forEach((k) => localStorage.removeItem(k)); // admin mengubah data: simpanan lama dibuang
  return { status: res.status, ok: res.ok, body };
};
// Ambil data: kembalikan isinya, atau lempar error dengan pesan yang siap ditampilkan (403, 404, 500, server mati)
const getData = async (path) => {
  const r = await api(path).catch(() => ({ ok: false, body: { message: NO_SERVER } }));
  if (!r.ok) throw new Error(r.body?.message ?? "Data gagal dimuat. Muat ulang halaman ini.");
  return r.body;
};

// Untuk data yang jarang berubah (studio, jumlah judul): disimpan 10 menit di browser, jadi pindah halaman tidak bertanya lagi ke server
const getCached = (path) => cached(localStorage, "api:" + path, CACHE_MS, () => getData(path));

// Judul dunia ini yang ada di library, dicocokkan dari tipe dan namanya. Server mati: kosong, halaman pencarian tetap jalan
// shortcut: maksimal 200 judul. Kalau library lebih besar, cocokkan di server
const titleKey = (type, title) => `${type}:${title.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "")}`;
const inLibrary = async () => {
  const ids = new Map();
  try {
    for (let p = 1; p <= 4; p++) {
      const { data, meta } = await getCached(`/media?type=${world}&per_page=50&page=${p}`);
      data.forEach((m) => ids.set(titleKey(m.type, m.title), m.id)); if (p >= meta.last_page) break;
    }
  } catch {}
  return ids;
};

// [RBAC] Modul 6 (2.3 UI Berdasarkan Role): role dari server menimpa role di browser, jadi mengubahnya lewat F12 percuma
const meReady = (async () => {
  if (!auth.token) return null;
  const { data } = await getData("/auth/me");
  if (auth.token) auth.store.setItem("flipplay_role", data.role);
  return data;
})();
meReady.catch(() => {}); // server mati: halaman publik tetap jalan

// [JWT] Modul 6 (2.5 Logout): token dimatikan di server, lalu dihapus dari browser
const logout = async () => {
  let message = "Kamu sudah keluar.";
  try { const r = await api("/auth/logout", { method: "POST" }); if (!r.ok) throw r; }
  catch { message = "Kamu sudah keluar di browser ini, tapi server tidak menjawab."; }
  auth.clear();
  goTo("login.html", message);
};

// Tombol Masuk atau Keluar di menu
{
  const li = document.createElement("li");
  li.innerHTML = auth.token
    ? '<button class="auth-link" type="button">Keluar</button>'
    : `<a class="auth-link" href="login.html"${/\/login\.html$/.test(location.pathname) ? ' aria-current="page"' : ""}>Masuk</a>`;
  li.querySelector("button")?.addEventListener("click", (e) => { e.target.disabled = true; e.target.textContent = "Keluar..."; logout(); });
  document.getElementById("menu").append(li);
  // [RBAC] Modul 6 (2.3 UI Berdasarkan Role): menu Admin hanya untuk creator, menggantikan Koleksi
  const shelf = document.querySelector('#menu a[href="koleksi.html"]');
  if (shelf && auth.role === "creator") { shelf.href = "admin.html"; shelf.textContent = "Admin"; }
  // Tombol Back setelah keluar tidak boleh menampilkan halaman lama
  const tokenAtLoad = auth.token;
  addEventListener("pageshow", (e) => { if (e.persisted && auth.token !== tokenAtLoad) location.reload(); });
}

// Error 422 per field
const clearErrors = (form) => {
  form.querySelectorAll(".err").forEach((s) => (s.textContent = ""));
  form.querySelectorAll("[aria-invalid]").forEach((i) => i.removeAttribute("aria-invalid"));
};
const showErrors = (form, errors) => {
  Object.entries(errors).forEach(([field, msgs]) => {
    const s = form.querySelector(`.err[data-for="${field}"]`); if (s) s.textContent = msgs[0];
    form.elements[field]?.setAttribute("aria-invalid", "true");
  });
  form.querySelector("[aria-invalid]")?.focus();
};

// Form login dan register: kirim, tahan tombol selama request, tampilkan error
const authForm = (form, path, onOk) => {
  const note = form.querySelector(".form-note"), submit = form.querySelector("[type=submit]"), label = submit.textContent;
  const say = (message, bad) => { note.textContent = message ?? ""; note.classList.toggle("bad", !!bad); };
  say(takeFlash());

  form.querySelector(".peek").addEventListener("click", (e) => {
    const input = form.elements.password, show = input.type === "password";
    input.type = show ? "text" : "password";
    e.target.textContent = show ? "Sembunyikan" : "Lihat";
    e.target.setAttribute("aria-label", `${e.target.textContent} password`);
  });

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    clearErrors(form); say();
    submit.disabled = true; submit.textContent = path === "/auth/login" ? "Sedang masuk..." : "Membuat akun...";
    try {
      const r = await api(path, { method: "POST", body: JSON.stringify(Object.fromEntries(new FormData(form))) });
      if (r.ok) return onOk(r.body);
      if (r.status === 422) showErrors(form, r.body.errors);
      else say(r.body?.message ?? "Belum berhasil. Coba beberapa menit lagi.", true); // 401, 429, 500
    } catch {
      say(NO_SERVER, true);
    }
    submit.disabled = false; submit.textContent = label;
  });
};
