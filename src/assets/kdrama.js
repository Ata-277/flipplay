// Dunia K-drama: isi katalog buku cerita cat air di Cari dan Koleksi. Gambarnya assets/kdrama/NAMA.webp, yang kecil di kecil/.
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
if (world === "k_drama" && document.querySelector(".pembuka")) {
  if (typeof pasangKatalog === "function") pasangKatalog({
    halaman: document.querySelector(".pembuka").dataset.page, benda: DUNIA_KDRAMA, map: "kdrama", lang: "ko", judul: "Isi buku ceritanya", ket: "Isi buku cerita K-drama, sudah dikelompokkan.", contoh: "payung",
    unsur: [["Payung", "Payung"], ["Hujan", "Hujan"], ["Kafe", "Kafe"], ["Hanbok", "Hanbok"], ["Sakura", "Sakura"], ["Salju", "Salju"], ["Lampu", "Lampu jalan"]],
    folder: [["suasana", "Suasana & Latar", "Jalanan, kafe, pantai, dan semua yang enak dilihat."], ["momen", "Momen Ikonik", "Payung berdua, nunggu bus, dan orang-orangnya."], ["properti", "Properti Kecil", "Kopi, ramyun, surat, gembok, dan payung bening."]],
  });
}
