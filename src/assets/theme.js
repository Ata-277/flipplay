// Dunia yang dibuka: anime, donghua, c_drama, atau k_drama. Dari alamat (?dunia=), lalu tab ini, lalu kunjungan terakhir.
// Dipasang di <head> supaya gayanya langsung benar saat halaman dibuka.
(() => {
  const root = document.documentElement, all = ["anime", "donghua", "c_drama", "k_drama"];
  const read = (store) => { try { return window[store].getItem("dunia"); } catch { return null; } };
  const asked = root.dataset.dunia ?? new URLSearchParams(location.search).get("dunia");
  const now = [asked, read("sessionStorage"), read("localStorage")].find((x) => all.includes(x)) ?? "anime";
  root.dataset.dunia = now;
  try { sessionStorage.setItem("dunia", now); if (all.includes(asked)) localStorage.setItem("dunia", now); } catch {}
})();

// Mode gelap. Dipasang di <head> supaya halaman tidak berkedip terang saat dibuka.
(() => {
  const root = document.documentElement;
  const saved = () => { try { return localStorage.getItem("theme"); } catch { return null; } };
  const apply = (theme) => {
    root.dataset.theme = theme === "dark" ? "dark" : "light";
    const btn = document.getElementById("theme-btn");
    if (btn) btn.title = root.dataset.theme === "dark" ? "Ganti ke mode terang" : "Ganti ke mode gelap";
    btn?.setAttribute("aria-label", btn.title);
  };
  apply(saved());
  document.addEventListener("DOMContentLoaded", () => {
    apply(root.dataset.theme);
    document.getElementById("theme-btn")?.addEventListener("click", () => {
      const next = root.dataset.theme === "dark" ? "light" : "dark";
      apply(next);
      try { localStorage.setItem("theme", next); } catch {}
    });
  });
  // Samakan tema saat kembali lewat tombol Back, dan saat diganti dari tab lain
  addEventListener("pageshow", (e) => { if (e.persisted) apply(saved()); });
  addEventListener("storage", (e) => { if (e.key === "theme") apply(e.newValue); });
})();
