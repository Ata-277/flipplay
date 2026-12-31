// Halaman Admin, yaitu "Creator Studio" di soal demo. Semua data lewat api() di auth.js.
const TABS = ["ringkasan", "judul", "studio", "pengguna"];

// Baris dibuat ulang setelah simpan atau hapus. Fokus keyboard kembali ke baris itu, atau ke tombol tambah kalau barisnya sudah tidak ada
let backTo = null;
const refocus = (box) => {
  const id = backTo; backTo = null;
  if (id === null || document.activeElement !== document.body) return;
  (box.querySelector(`[data-id="${id}"] [data-edit], [data-fix="${id}"]`) ?? box.closest("[data-tab]").querySelector("#add-media, #add-studio, [data-show]"))?.focus();
};

// Isi satu area dari API: tampilkan status memuat, lalu data atau pesan error
const load = async (box, path, render) => {
  const req = (box.dataset.req = String(+(box.dataset.req ?? 0) + 1));
  const say = (html) => { box.innerHTML = box.tagName === "TBODY" ? `<tr><td colspan="9">${html}</td></tr>` : `<p>${html}</p>`; };
  box.setAttribute("aria-busy", "true");
  if (!box.children.length) say("Memuat data...");
  const r = await (typeof path === "function" ? path() : api(path)).catch((e) => ({ ok: false, body: { message: e instanceof TypeError ? NO_SERVER : e.message } }));
  if (box.dataset.req !== req) return; // sudah ada permintaan yang lebih baru
  box.removeAttribute("aria-busy");
  if (r.ok) { render(r.body); refocus(box); }
  else say(`${esc(r.body?.message ?? "Data gagal dimuat.")} <button class="btn" type="button" data-retry>Coba lagi</button>`);
};

// ---------- Ringkasan (GET /creator-studio/summary dan semua judul) ----------
let admin = "", all = [];
// shortcut: maksimal 200 judul. Kalau library lebih besar dari itu, pindahkan hitungannya ke SummaryController
const allMedia = async () => {
  const list = [];
  for (let p = 1; p <= 4; p++) {
    const { data, meta } = await getData(`/creator-studio/media?sort=latest&per_page=50&page=${p}`);
    list.push(...data); if (p >= meta.last_page) break;
  }
  return list;
};
const missing = (m) => [!m.synopsis && "sinopsis", m.rating == null && "rating", !m.studio && "studio"].filter(Boolean);
const loadSummary = () => load($("summary"), async () => {
  const [sum, list] = await Promise.all([getData("/creator-studio/summary"), allMedia()]);
  return { ok: true, body: { d: sum.data, list } };
}, ({ d, list }) => {
  all = list;
  const gaps = all.filter((m) => missing(m).length), rows = 5, fit = 14;
  $("hello").textContent = `${d.media} judul, ${d.studios} studio, ${d.users} pengunjung, ${d.creators} admin. Masuk sebagai ${admin}.`;
  $("summary").innerHTML = `<h2>Judul per tipe</h2>
    <ul class="types">${Object.entries(typeLabel).map(([type, label]) => {
      const mine = all.filter((m) => m.type === type), more = mine.length - fit;
      return `<li><a href="#judul" data-show="${type}"><b>${label}</b><span>${mine.length} judul</span></a>
        <div class="stack">${mine.slice(0, fit).map((m) => coverEl(m)).join("") || `Belum ada ${label}.`}${more > 0 ? `<a href="#judul" data-show="${type}">${more} lagi</a>` : ""}</div>
        ${mine.length ? "" : `<button class="btn solid" type="button" data-new="${type}">Tambah ${label}</button>`}</li>`; }).join("")}</ul>
    <div class="two">
      <section><h2>Belum lengkap${gaps.length ? ` (${gaps.length})` : ""}</h2>
        <ul class="top">${gaps.slice(0, rows).map((m) => `<li>${coverEl(m)}<span>${esc(m.title)}<small>Belum ada ${missing(m).join(", ")}</small></span><button class="btn" type="button" data-fix="${m.id}" aria-label="Lengkapi ${esc(m.title)}">Lengkapi</button></li>`).join("") || '<li class="plain">Semua judul sudah punya sinopsis, rating, dan studio.</li>'}</ul></section>
      <section><h2>Paling banyak masuk rak</h2>
        <ol class="top">${d.popular.map((m) => `<li>${coverEl(m)}<span>${esc(m.title)}</span><span class="muted">${m.collectors_count} orang</span></li>`).join("") || '<li class="plain">Belum ada judul yang masuk rak pengunjung.</li>'}</ol></section>
    </div>`;
  fillCovers();
});
$("summary").addEventListener("click", (e) => {
  const show = e.target.closest("[data-show]"), fix = e.target.closest("[data-fix]"), add = e.target.closest("[data-new]");
  if (show) { $("search").value = ""; $("ftype").value = show.dataset.show; page = 1; } // tautannya sendiri yang membuka tab Judul
  if (fix) openMedia(all.find((m) => m.id === +fix.dataset.fix));
  if (add) openMedia(null, add.dataset.new);
});

// ---------- Judul (GET /creator-studio/media) ----------
let media = [], page = 1;
const loadMedia = (p = page) => {
  page = p;
  const q = new URLSearchParams({ sort: "latest", per_page: 10, page, search: $("search").value.trim(), type: $("ftype").value });
  return load($("rows-media"), `/creator-studio/media?${q}`, ({ data, meta }) => {
    if (!data.length && page > 1) return loadMedia(meta.last_page); // baris terakhir di halaman ini baru dihapus
    media = data;
    $("rows-media").innerHTML = data.map((m) => `<tr data-id="${m.id}">
      <td><div class="main-cell">${coverEl(m)}<div>${esc(m.title)}<small>${esc(m.genre)}</small></div></div></td>
      <td data-label="Tipe">${typeLabel[m.type]}</td>
      <td data-label="Episode" class="num">${m.total}</td>
      <td data-label="Rating" class="num">${m.rating ?? "-"}</td>
      <td data-label="Studio">${esc(m.studio?.name ?? "-")}</td>
      <td data-label="Di rak" class="num">${m.collectors_count} orang</td>
      <td class="row-act"><button class="btn" type="button" data-edit aria-label="Ubah ${esc(m.title)}">Ubah</button> <button class="btn danger" type="button" data-del aria-label="Hapus ${esc(m.title)}">Hapus</button></td>
    </tr>`).join("") || '<tr><td colspan="9">Tidak ada judul yang cocok. <button class="btn" type="button" id="clear">Tampilkan semua judul</button></td></tr>';
    $("page-info").textContent = `Halaman ${meta.current_page} dari ${meta.last_page} (${meta.total} judul)`;
    $("prev").disabled = meta.current_page <= 1;
    $("next").disabled = meta.current_page >= meta.last_page;
    fillCovers();
  });
};
$("rows-media").addEventListener("click", (e) => { if (e.target.id === "clear") { $("search").value = $("ftype").value = ""; loadMedia(1); $("search").focus(); } });
$("prev").addEventListener("click", () => loadMedia(page - 1));
$("next").addEventListener("click", () => loadMedia(page + 1));
$("ftype").addEventListener("change", () => loadMedia(1));
let typing;
$("search").addEventListener("input", () => { clearTimeout(typing); typing = setTimeout(() => loadMedia(1), 400); });

// ---------- Studio (GET /studios) ----------
let studios = null;
const loadStudios = () => load($("rows-studio"), "/studios", ({ data }) => {
  studios = data;
  $("rows-studio").innerHTML = data.map((s) => `<tr data-id="${s.id}">
    <td>${esc(s.name)}</td><td data-label="Negara">${esc(s.country)}</td><td data-label="Jumlah judul" class="num">${s.media_count}</td>
    <td class="row-act"><button class="btn" type="button" data-edit aria-label="Ubah ${esc(s.name)}">Ubah</button> <button class="btn danger" type="button" data-del aria-label="Hapus ${esc(s.name)}">Hapus</button></td>
  </tr>`).join("") || '<tr><td colspan="9">Belum ada studio. Tekan Tambah studio untuk mulai.</td></tr>';
});

// ---------- Pengguna (GET /users) ----------
const loadUsers = () => load($("rows-user"), "/users", ({ data }) => {
  $("user-info").textContent = `${data.length} akun terdaftar.`;
  $("rows-user").innerHTML = data.map((u) => `<tr><td>${esc(u.name)}</td><td data-label="Email">${esc(u.email)}</td><td data-label="Role">${roleLabel[u.role]}</td><td data-label="Isi rak" class="num">${u.collection_count} judul</td></tr>`).join("");
});

// ---------- Form tambah dan ubah ----------
// [FILE UPLOAD] Modul 6 (3.1 dan 3.2): FormData, dan PATCH dikirim sebagai POST + _method karena PHP tidak membaca file dari PATCH
const saveForm = (form, path, done) => form.addEventListener("submit", async (e) => {
  e.preventDefault();
  clearErrors(form);
  const id = form.dataset.id, data = new FormData(form), buttons = form.querySelectorAll("[type=submit]"), submit = e.submitter ?? buttons[0], label = submit.textContent;
  if (!data.get("cover")?.size) data.delete("cover");
  if (id) data.append("_method", "PATCH");
  buttons.forEach((b) => (b.disabled = true)); submit.textContent = "Menyimpan...";
  try {
    const r = await api(id ? `${path}/${id}` : path, { method: "POST", body: data });
    if (r.status === 422) { showErrors(form, r.body.errors); toast("Belum tersimpan. Perbaiki isian yang ditandai.", true); }
    else if (!r.ok) toast(r.body?.message ?? "Gagal disimpan. Coba lagi.", true);
    else {
      const { id: saved, title, name } = r.body.data, type = data.get("type");
      delete form.dataset.dirty; backTo = saved; closeDialogs(); toast(`"${title ?? name}" disimpan.`); done(!id);
      if (submit.id === "save-more") openMedia(null, type);
    }
  } catch { toast(NO_SERVER, true); }
  buttons.forEach((b) => (b.disabled = false)); submit.textContent = label;
});
const openForm = (form, item, fields) => {
  form.reset(); clearErrors(form); delete form.dataset.dirty;
  item ? (form.dataset.id = item.id) : delete form.dataset.id;
  if (item) fields.forEach((f) => (form.elements[f].value = item[f] ?? ""));
  form.closest("dialog").showModal();
};

// Pratinjau: kartu yang nanti dilihat pengunjung, ikut berubah selama diketik
let editing = null;
const preview = () => {
  const f = $("form-media").elements;
  $("pv-title").textContent = f.title.value.trim() || "Judul belum diisi";
  $("pv-meta").textContent = [typeLabel[f.type.value], f.total.value && `${f.total.value} episode`, f.rating.value && `★\u00a0${f.rating.value}`].filter(Boolean).join(", ");
};
const previewCover = () => {
  const f = $("form-media").elements, file = f.cover.files[0];
  $("cover-view").innerHTML = coverEl({ title: f.title.value.trim(), type: f.type.value, cover_url: file ? URL.createObjectURL(file) : editing?.cover_url });
  if (f.title.value.trim() || file || editing?.cover_url) fillCovers(); // tanpa file: dicari otomatis, sama seperti di web
};
$("form-media").addEventListener("input", preview);
["title", "type", "cover"].forEach((n) => $("form-media").elements[n].addEventListener("change", previewCover));
// Esc, refresh, dan tombol Back tidak membuang isian yang belum disimpan
addEventListener("beforeunload", (e) => { if (document.querySelector("dialog[open] form[data-dirty]")) e.preventDefault(); });
document.querySelectorAll("dialog form").forEach((f) => {
  f.addEventListener("input", () => (f.dataset.dirty = 1));
  const d = f.closest("dialog");
  d.addEventListener("cancel", (e) => { if (e.target === d && f.dataset.dirty) { e.preventDefault(); toast("Isianmu belum disimpan. Tekan Simpan, atau Batal untuk membuangnya.", true); } });
});
const openMedia = async (m, type) => {
  const form = $("form-media");
  $("dm-title").textContent = m ? "Ubah judul" : "Tambah judul";
  openForm($("form-media"), m, ["title", "type", "genre", "aura", "total", "rating", "synopsis"]);
  if (type) form.elements.type.value = type;
  editing = m; preview(); previewCover();
  $("save-more").classList.toggle("hidden", !!m);
  $("cover-link").classList.toggle("hidden", !m?.cover_url);
  if (m?.cover_url) $("cover-link").href = m.cover_url;
  // Selama daftar studio belum ada, pilihan dikunci supaya studio lama tidak terhapus saat disimpan
  const sel = $("m-studio_id"), opened = form.dataset.id;
  sel.disabled = true; sel.innerHTML = "<option>Memuat studio...</option>";
  if (!studios) { const r = await api("/studios").catch(() => null); if (r?.ok) studios = r.body.data; }
  if (form.dataset.id !== opened) return;
  if (!studios) { sel.innerHTML = "<option>Daftar studio gagal dimuat</option>"; return; }
  sel.innerHTML = '<option value="">Tanpa studio</option>' + studios.map((s) => `<option value="${s.id}">${esc(s.name)}</option>`).join("");
  sel.value = m?.studio?.id ?? ""; sel.disabled = false;
};
const openStudio = (s) => { $("ds-title").textContent = s ? "Ubah studio" : "Tambah studio"; openForm($("form-studio"), s, ["name", "country"]); };

$("add-media").addEventListener("click", () => openMedia());
$("add-studio").addEventListener("click", () => openStudio());
saveForm($("form-media"), "/creator-studio/media", (isNew) => {
  if (isNew) { $("search").value = ""; $("ftype").value = ""; } // judul baru langsung terlihat di baris pertama
  if (tab !== "judul") return loaders[tab](); // dibuka dari Ringkasan
  loadMedia(isNew ? 1 : page);
});
saveForm($("form-studio"), "/creator-studio/studios", loadStudios);

// ---------- Hapus, selalu minta konfirmasi ----------
let confirmed;
const askDelete = (row, name, title, text, path, done, undo) => {
  $("dc-title").textContent = `Hapus "${title}"?`; $("dc-text").textContent = text; $("dc-yes").textContent = `Hapus ${name}`;
  confirmed = async () => {
    row.remove(); closeDialogs(); // barisnya hilang duluan. Kalau server menolak, done() memuatnya lagi
    const r = await api(path, { method: "DELETE" }).catch(() => null);
    backTo = 0; toast(r?.ok ? `"${title}" dihapus.` : r?.body?.message ?? (r ? "Gagal dihapus. Coba lagi." : NO_SERVER), !r?.ok, r?.ok && undo); done();
  };
  $("dlg-confirm").showModal();
};
$("dc-yes").addEventListener("click", () => confirmed());

const rowClick = (tbody, find, edit, del) => $(tbody).addEventListener("click", (e) => {
  const item = find(+e.target.closest("tr")?.dataset.id);
  if (!item) return;
  if (e.target.closest("[data-edit]")) edit(item);
  if (e.target.closest("[data-del]")) del(item, e.target.closest("tr"));
});
rowClick("rows-media", (id) => media.find((m) => m.id === id), openMedia, (m, row) =>
  askDelete(row, "judul", m.title, `Judul ini hilang dari web${m.collectors_count ? ` dan dari rak ${m.collectors_count} orang` : ""}. Salah hapus? Tekan Urungkan di pesan yang muncul setelahnya.`, `/creator-studio/media/${m.id}`, () => loadMedia(), async () => { // POST /creator-studio/media/{id}/restore: rak pengunjung ikut kembali
    const r = await api(`/creator-studio/media/${m.id}/restore`, { method: "POST" }).catch(() => ({ body: { message: NO_SERVER } }));
    toast(r.ok ? `"${m.title}" dikembalikan.` : r.body?.message ?? "Gagal dikembalikan. Coba lagi.", !r.ok); loadMedia();
  }));
rowClick("rows-studio", (id) => studios?.find((s) => s.id === id), openStudio, (s, row) =>
  askDelete(row, "studio", s.name, `Studio yang dihapus tidak bisa dikembalikan.${s.media_count ? ` ${s.media_count} judulnya tetap ada, tapi jadi tanpa studio.` : ""}`, `/creator-studio/studios/${s.id}`, loadStudios));

// ---------- Tab ----------
const loaders = { ringkasan: loadSummary, judul: () => loadMedia(), studio: loadStudios, pengguna: loadUsers };
let tab;
const openTab = () => {
  const name = tab = TABS.includes(location.hash.slice(1)) ? location.hash.slice(1) : TABS[0];
  document.querySelectorAll("[data-tab]").forEach((s) => s.classList.toggle("hidden", s.dataset.tab !== name));
  document.querySelectorAll('#menu a[href^="#"]').forEach((a) => (a.hash === `#${name}` ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current")));
  scrollTo({ top: 0, behavior: "instant" });
  loaders[name]();
};
document.addEventListener("click", (e) => { if (e.target.closest("[data-retry]")) openTab(); });

// [RBAC] Modul 6 (Role dan akses halaman): route guard. Role diambil dari server, bukan dari browser
(async () => {
  if (!auth.token) return goTo("login.html", "Masuk dulu sebagai admin.");
  let me;
  try { me = await meReady; } catch { $("checking").classList.add("hidden"); $("offline").classList.remove("hidden"); return; }
  if (me.role !== "creator") return goTo("login.html", "Halaman Admin khusus admin. Masuk dengan akun admin.");
  $("checking").classList.add("hidden");
  admin = me.name;
  const flash = takeFlash(); if (flash) toast(flash);
  addEventListener("hashchange", () => { if (location.hash !== "#konten") openTab(); }); // #konten: tautan lompat ke isi
  openTab();
})();
