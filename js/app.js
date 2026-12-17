/* PANJI MARKET — aplikasi front-end (tanpa backend).
   Routing hash, state di localStorage, data contoh dari js/data.js. */
(function () {
  "use strict";
  var LS_KEY = "panji-market-state-v1";
  var clone = function (o) { return JSON.parse(JSON.stringify(o)); };

  function defaultState() {
    return {
      version: 1,
      accounts: clone(window.PM_DATA.accounts),
      orders: clone(window.PM_DATA.orders),
      myOrders: clone(window.PM_DATA.myOrders),
      customers: clone(window.PM_DATA.customers),
      returns: clone(window.PM_DATA.returns),
      profile: clone(window.PM_DATA.profile),
      checkout: { accountId: "ML-2048", duration: 1, date: "2025-06-24", method: "DANA", orderId: "PM-24061", proofName: "" },
      orderSeq: 24062
    };
  }
  var state;
  try {
    var saved = JSON.parse(localStorage.getItem(LS_KEY) || "null");
    state = (saved && saved.version === 1) ? saved : defaultState();
  } catch (e) { state = defaultState(); }
  function save() { try { localStorage.setItem(LS_KEY, JSON.stringify(state)); } catch (e) {} }

  /* ---------- util ---------- */
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function rp(n) { return "Rp " + Number(n).toLocaleString("id-ID"); }
  var MONTHS = ["Januari","Februari","Maret","April","Mei","Juni","Juli","Agustus","September","Oktober","November","Desember"];
  var MONTHS_SHORT = ["Jan","Feb","Mar","Apr","Mei","Jun","Jul","Agu","Sep","Okt","Nov","Des"];
  function fmtDateLong(iso) {
    var d = new Date(iso + "T12:00:00");
    return d.getDate() + " " + MONTHS[d.getMonth()] + " " + d.getFullYear();
  }
  function fmtDateShort(iso) {
    var d = new Date(iso + "T12:00:00");
    return d.getDate() + " " + MONTHS_SHORT[d.getMonth()] + " " + d.getFullYear();
  }
  function addDays(iso, days) {
    var d = new Date(iso + "T12:00:00");
    d.setDate(d.getDate() + days);
    return d.toISOString().slice(0, 10);
  }
  function gameMeta(name) {
    var g = window.PM_DATA.games.filter(function (x) { return x.name === name; })[0];
    return g || { name: name, short: name.slice(0, 4).toUpperCase(), cover: "#eae2fc" };
  }
  function accountById(id) {
    return state.accounts.filter(function (a) { return a.id === id; })[0] || state.accounts[0];
  }
  /* Status tampil persis desain: di sisi pelanggan semua akun contoh
     berstatus Tersedia; di tabel admin akun dengan pesanan aktif tampil Disewa. */
  function displayStatus(account, forAdmin) {
    if (account.status && account.status !== "Tersedia") return account.status;
    if (!forAdmin) return "Tersedia";
    var firstOfGame = state.accounts.filter(function (a) { return a.game === account.game; })[0];
    var rented = state.orders.some(function (o) { return o.game === account.game && o.status === "Aktif"; });
    return (rented && firstOfGame && firstOfGame.id === account.id) ? "Disewa" : "Tersedia";
  }
  function badge(status) {
    var cls = { "Tersedia": "green", "Aktif": "green", "Disetujui": "green",
      "Menunggu": "amber", "Disewa": "purple", "Selesai": "gray",
      "Ditolak": "red", "Nonaktif": "gray" }[status] || "gray";
    return '<span class="badge ' + cls + '">' + esc(status) + "</span>";
  }
  function toast(msg, type) {
    var root = document.getElementById("toast-root");
    var el = document.createElement("div");
    el.className = "toast" + (type ? " " + type : "");
    el.innerHTML = "<span aria-hidden='true'>" + (type === "error" ? "⚠" : type === "success" ? "✓" : "ⓘ") + "</span><span>" + esc(msg) + "</span>";
    root.appendChild(el);
    setTimeout(function () { el.remove(); }, 4200);
  }
  var modalCallback = null;
  function openModal(html) {
    document.getElementById("modal-root").innerHTML =
      '<div class="modal-backdrop" data-action="close-modal"><div class="modal" role="dialog" aria-modal="true" onclick="event.stopPropagation()">' + html + "</div></div>";
  }
  function closeModal() { document.getElementById("modal-root").innerHTML = ""; modalCallback = null; }
  function confirmModal(title, body, confirmLabel, cb) {
    modalCallback = cb;
    openModal("<h2>" + esc(title) + "</h2><p>" + esc(body) + "</p>" +
      '<div class="modal-actions"><button class="btn outline" data-action="close-modal">Batal</button>' +
      '<button class="btn" data-action="confirm-modal">' + esc(confirmLabel) + "</button></div>");
  }

  /* ---------- komponen ---------- */
  function logo(href) {
    return '<a class="logo" href="' + (href || "#/beranda") + '" aria-label="PANJI MARKET"><span class="mark" aria-hidden="true">◈</span>PANJI MARKET</a>';
  }
  function cover(account, cls, rankOverride) {
    var meta = gameMeta(account.game);
    var bg = meta.image
      ? "background-image:linear-gradient(180deg,rgba(10,6,32,.04) 42%,rgba(10,6,32,.78) 100%),url('" + esc(meta.image) + "')"
      : "background:" + meta.cover;
    return '<div class="cover ' + (cls || "") + (meta.image ? " has-image" : "") + '" style="' + bg + '" aria-hidden="true">' +
      '<span class="spark">✦</span><span class="game-name">' + esc(account.game.toUpperCase()) + "</span>" +
      '<span class="rank">' + esc(rankOverride || account.rank) + "</span></div>";
  }
  function accountCard(account) {
    return '<a class="account-card" href="#/detail-akun?id=' + encodeURIComponent(account.id) + '">' +
      cover(account) + badge(displayStatus(account)) +
      "<h3>" + esc(account.game) + " • " + esc(account.rank) + "</h3>" +
      '<p class="sub">Akun siap dimainkan</p>' +
      '<p class="price">' + rp(account.price) + " <span>/ hari</span></p></a>";
  }
  function bottomNav(active) {
    var items = [["beranda", "⌂", "Beranda"], ["katalog", "⌕", "Katalog"],
      ["pesanan-saya", "▤", "Pesanan"], ["profil", "○", "Profil"]];
    return '<nav class="bottomnav" aria-label="Navigasi bawah">' + items.map(function (it) {
      return '<a href="#/' + it[0] + '" class="' + (active === it[0] ? "active" : "") + '"><span class="ic" aria-hidden="true">' + it[1] + "</span>" + it[2] + "</a>";
    }).join("") + "</nav>";
  }
  function customerShell(active, content) {
    var links = [["beranda", "Beranda"], ["katalog", "Katalog"], ["pesanan-saya", "Pesanan saya"]];
    return '<header class="topnav"><div class="topnav-inner">' + logo("#/beranda") +
      "<nav aria-label='Navigasi utama'>" + links.map(function (l) {
        return '<a href="#/' + l[0] + '" class="' + (active === l[0] ? "active" : "") + '">' + l[1] + "</a>";
      }).join("") + "</nav>" +
      '<a class="mobile-catalog" href="#/katalog" aria-label="Katalog">⌕</a>' +
      '<a class="profile-btn" href="#/profil">Profil</a></div></header>' +
      '<main class="container">' + content + "</main>" + bottomNav(active);
  }
  function pageHead(eyebrow, title, sub) {
    return '<div class="page-head"><p class="eyebrow">' + esc(eyebrow) + "</p><h1>" + esc(title) + "</h1><p>" + esc(sub) + "</p></div>";
  }
  function field(id, label, inputHtml) {
    return '<div class="field"><label for="' + id + '">' + esc(label) + "</label>" + inputHtml +
      '<p class="field-error" id="err-' + id + '"></p></div>';
  }
  function textInput(id, type, placeholder, attrs) {
    return '<input class="input" id="' + id + '" name="' + id + '" type="' + type + '" placeholder="' + esc(placeholder) + '" ' + (attrs || "") + ">";
  }
  function passwordInput(id, placeholder, autocomplete) {
    return '<div class="input-wrap"><input class="input" id="' + id + '" name="' + id + '" type="password" placeholder="' + esc(placeholder) +
      '" autocomplete="' + (autocomplete || "current-password") + '" style="padding-right:48px">' +
      '<button type="button" class="eye-btn" data-action="toggle-pw" data-target="' + id + '" aria-label="Tampilkan atau sembunyikan password">◉</button></div>';
  }
  function setError(id, msg) {
    var input = document.getElementById(id), err = document.getElementById("err-" + id);
    if (input) input.classList.toggle("error", !!msg);
    if (err) { err.textContent = msg || ""; err.classList.toggle("show", !!msg); }
    return !msg;
  }
  function validEmail(v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v); }

  /* ---------- halaman autentikasi ---------- */
  function authPanel() {
    return '<aside class="auth-panel"><p class="eyebrow">Sewa mudah, main lebih seru</p>' +
      "<h2>Akun favoritmu, siap dimainkan.</h2>" +
      "<p>Temukan akun game pilihan dengan proses sewa yang praktis dan transparan.</p></aside>";
  }
  function viewMasuk() {
    return '<div class="auth"><section class="auth-left">' + logo("#/masuk") +
      '<form class="auth-form" id="form-masuk" novalidate><h1>Selamat datang kembali</h1>' +
      '<p class="lead">Masuk untuk melanjutkan permainanmu.</p>' +
      field("email", "Email", textInput("email", "email", "nama@email.com", 'autocomplete="email"')) +
      field("password", "Password", passwordInput("password", "Masukkan password")) +
      '<div class="auth-row"><label class="check"><input type="checkbox" id="remember"> Ingat saya</label>' +
      '<a class="link" href="#/lupa-password">Lupa password?</a></div>' +
      '<button class="btn block" type="submit">Masuk</button>' +
      '<p class="auth-alt">Belum punya akun? &nbsp;<a class="link" href="#/daftar">Daftar sekarang</a></p>' +
      '<p class="auth-admin"><a class="link" href="#/admin/masuk">Masuk sebagai admin →</a></p>' +
      "</form></section>" + authPanel() + "</div>";
  }
  function viewDaftar() {
    return '<div class="auth"><section class="auth-left">' + logo("#/masuk") +
      '<form class="auth-form" id="form-daftar" novalidate><h1>Mulai petualanganmu</h1>' +
      '<p class="lead">Buat akun untuk menyewa dengan mudah.</p>' +
      field("nama", "Nama lengkap", textInput("nama", "text", "Nama lengkap kamu", 'autocomplete="name"')) +
      field("email", "Email", textInput("email", "email", "nama@email.com", 'autocomplete="email"')) +
      field("hp", "Nomor HP", textInput("hp", "tel", "08xxxxxxxxxx", 'autocomplete="tel" inputmode="tel"')) +
      field("password", "Password", passwordInput("password", "Minimal 8 karakter", "new-password")) +
      field("konfirmasi", "Konfirmasi password", passwordInput("konfirmasi", "Ulangi password", "new-password")) +
      '<button class="btn block" type="submit">Buat akun</button>' +
      '<p class="auth-alt">Sudah punya akun? &nbsp;<a class="link" href="#/masuk">Masuk</a></p>' +
      "</form></section>" + authPanel() + "</div>";
  }
  function viewLupaPassword() {
    return '<div class="forgot-wrap"><form class="forgot-card" id="form-lupa" novalidate>' + logo("#/masuk") +
      "<h1>Lupa password?</h1>" +
      '<p class="lead">Masukkan email yang terdaftar. Kami akan mengirimkan petunjuk untuk mengatur ulang password.</p>' +
      field("email", "Email", textInput("email", "email", "nama@email.com", 'autocomplete="email"')) +
      '<button class="btn block" type="submit">Kirim petunjuk</button>' +
      '<p class="auth-alt"><a class="link" href="#/masuk">← Kembali masuk</a></p></form></div>';
  }
  function viewAdminMasuk() {
    return '<div class="auth"><section class="auth-left">' + logo("#/admin/masuk") +
      '<form class="auth-form" id="form-admin-masuk" novalidate><h1>Portal admin</h1>' +
      '<p class="lead">Masuk untuk mengelola PANJI MARKET.</p>' +
      field("email", "Email admin", textInput("email", "email", "admin@panjimarket.id", 'autocomplete="email"')) +
      field("password", "Password", passwordInput("password", "Masukkan password")) +
      '<div class="auth-row"><span></span><button type="button" class="link" data-action="admin-lupa">Lupa password?</button></div>' +
      '<button class="btn block" type="submit">Masuk ke dashboard</button>' +
      '<p class="auth-alt" style="text-align:left"><a class="link" href="#/masuk" style="color:var(--muted);font-weight:500">← &nbsp;Kembali ke pelanggan</a></p>' +
      "</form></section>" +
      '<aside class="auth-panel"><p class="eyebrow">Panji Market &nbsp;/&nbsp; Admin</p>' +
      "<h2>Kelola semuanya dalam satu tempat.</h2>" +
      "<p>Pantau akun, pesanan, dan pembayaran dengan lebih mudah.</p>" +
      '<div class="summary-card"><p class="label">RINGKASAN HARI INI</p><div class="summary-grid">' +
      '<div><p class="num">24</p><p class="cap">Pesanan baru</p></div>' +
      '<div><p class="num purple">Rp 2,4 jt</p><p class="cap">Pendapatan</p></div>' +
      "</div></div></aside></div>";
  }

  /* ---------- pelanggan: beranda & katalog ---------- */
  var catalog = { q: "", games: [], availableOnly: true, maxPrice: 100000, sort: "terbaru" };
  function viewBeranda() {
    var cats = window.PM_DATA.games.map(function (g) {
      return '<button class="category-card" data-action="go-category" data-game="' + esc(g.name) + '">' +
        '<span class="category-icon" aria-hidden="true" style="background-image:linear-gradient(180deg,rgba(10,6,32,.05),rgba(10,6,32,.55)),url(\'' + esc(g.image) + '\')">' + esc(g.short) + "</span>" +
        "<span><h3>" + esc(g.name) + '</h3><span>Lihat akun →</span></span></button>';
    }).join("");
    var cards = state.accounts.slice(0, 4).map(accountCard).join("");
    return customerShell("beranda",
      '<section class="banner"><p class="eyebrow">Sewa akun game pilihan</p>' +
      "<h1>Main lebih seru, tanpa batas.</h1>" +
      "<p>Temukan akun game favoritmu dengan harga yang bersahabat.</p>" +
      '<a class="btn" href="#/katalog">Jelajahi akun →</a></section>' +
      '<h2 class="section-title">Cari akun impianmu</h2>' +
      '<form class="searchbar" id="form-search-home"><span class="icon" aria-hidden="true">⌕</span>' +
      '<input id="search-home" type="search" placeholder="Cari game, rank, atau kata kunci..." aria-label="Cari akun">' +
      '<button class="btn" type="submit">Cari</button></form>' +
      '<h2 class="section-title">Kategori game</h2><div class="category-grid">' + cats + "</div>" +
      '<h2 class="section-title">Akun terbaru &amp; rekomendasi <a class="link" href="#/katalog">Lihat semua →</a></h2>' +
      '<div class="cards-grid">' + cards + "</div>");
  }
  function filteredAccounts() {
    var list = state.accounts.filter(function (a) {
      var q = catalog.q.trim().toLowerCase();
      var matchQ = !q || (a.game + " " + a.rank + " " + a.id).toLowerCase().indexOf(q) !== -1;
      var matchG = !catalog.games.length || catalog.games.indexOf(a.game) !== -1;
      var matchS = !catalog.availableOnly || displayStatus(a) === "Tersedia";
      var matchP = a.price <= catalog.maxPrice;
      return matchQ && matchG && matchS && matchP;
    });
    if (catalog.sort === "termurah") list.sort(function (a, b) { return a.price - b.price; });
    if (catalog.sort === "termahal") list.sort(function (a, b) { return b.price - a.price; });
    if (catalog.sort === "nama") list.sort(function (a, b) { return a.game.localeCompare(b.game); });
    return list;
  }
  function catalogGridHtml() {
    var list = filteredAccounts();
    if (!list.length) return '<div class="card empty" style="grid-column:1/-1"><span class="big" aria-hidden="true">⌕</span>' +
      "Tidak ada akun yang cocok dengan filtermu.<br>Coba ubah kata kunci atau filter lain.</div>";
    return list.map(accountCard).join("");
  }
  function viewKatalog() {
    var gameChecks = window.PM_DATA.games.map(function (g) {
      var checked = catalog.games.indexOf(g.name) !== -1 ? " checked" : "";
      return '<label class="check"><input type="checkbox" class="filter-game" value="' + esc(g.name) + '"' + checked + "> " + esc(g.name) + "</label>";
    }).join("");
    var list = filteredAccounts();
    return customerShell("katalog",
      pageHead("Koleksi akun", "Temukan akun yang tepat", "Jelajahi akun pilihan yang siap untuk dimainkan.") +
      '<div class="mobile-filter-chips">' +
      '<select id="chip-game" aria-label="Filter game"><option value="">Game ⌄</option>' +
      window.PM_DATA.games.map(function (g) {
        return '<option value="' + esc(g.name) + '"' + (catalog.games[0] === g.name ? " selected" : "") + ">" + esc(g.name) + "</option>";
      }).join("") + "</select>" +
      '<select id="chip-price" aria-label="Filter harga"><option value="100000">Harga ⌄</option>' +
      '<option value="35000">≤ Rp 35.000</option><option value="40000">≤ Rp 40.000</option><option value="45000">≤ Rp 45.000</option></select>' +
      '<button type="button" id="chip-available" class="' + (catalog.availableOnly ? "on" : "") + '">Tersedia ✓</button></div>' +
      '<div class="catalog-layout"><aside class="card filter-card"><h2>Filter</h2>' +
      '<div class="filter-group"><h3>Game</h3>' +
      '<label class="check"><input type="checkbox" id="filter-all-games"' + (!catalog.games.length ? " checked" : "") + "> Semua game</label>" +
      gameChecks + "</div>" +
      '<div class="filter-group"><h3>Harga per hari</h3>' +
      '<div class="price-range" id="price-range-label">Rp 0 — ' + rp(catalog.maxPrice) + "</div>" +
      '<input type="range" id="filter-price" min="30000" max="100000" step="5000" value="' + catalog.maxPrice +
      '" aria-label="Harga maksimum per hari" style="width:100%;margin-top:14px;accent-color:var(--primary)"></div>' +
      '<div class="filter-group"><h3>Status</h3>' +
      '<label class="check"><input type="checkbox" id="filter-available"' + (catalog.availableOnly ? " checked" : "") + "> Tersedia saja</label></div>" +
      '<button class="btn block" data-action="apply-filter" style="height:44px">Terapkan filter</button></aside>' +
      "<section><div class='searchbar'><span class='icon' aria-hidden='true'>⌕</span>" +
      '<input id="catalog-search" type="search" placeholder="Cari akun atau game..." aria-label="Cari akun atau game" value="' + esc(catalog.q) + '"></div>' +
      '<div class="catalog-meta"><p class="count" id="catalog-count">Menampilkan ' + list.length + ' akun</p>' +
      '<label class="sort-wrap">Urutkan: <select id="catalog-sort" aria-label="Urutkan akun">' +
      '<option value="terbaru"' + (catalog.sort === "terbaru" ? " selected" : "") + ">Terbaru ⌄</option>" +
      '<option value="termurah"' + (catalog.sort === "termurah" ? " selected" : "") + ">Harga terendah</option>" +
      '<option value="termahal"' + (catalog.sort === "termahal" ? " selected" : "") + ">Harga tertinggi</option>" +
      '<option value="nama"' + (catalog.sort === "nama" ? " selected" : "") + ">Nama game</option></select></label></div>" +
      '<div class="catalog-grid" id="catalog-grid">' + catalogGridHtml() + "</div></section></div>");
  }
  function refreshCatalog() {
    var grid = document.getElementById("catalog-grid");
    if (!grid) return;
    grid.innerHTML = catalogGridHtml();
    document.getElementById("catalog-count").textContent = "Menampilkan " + filteredAccounts().length + " akun";
    var label = document.getElementById("price-range-label");
    if (label) label.textContent = "Rp 0 — " + rp(catalog.maxPrice);
  }

  /* ---------- pelanggan: detail, checkout, pembayaran ---------- */
  function viewDetailAkun(params) {
    var a = accountById(params.id || "ML-2048");
    var status = displayStatus(a);
    var specs = [["Rank", a.rank], ["Level", a.level]].concat(a.items || []);
    var specHtml = specs.map(function (s) {
      return '<div><p class="k">' + esc(s[0]) + '</p><p class="v">' + esc(s[1]) + "</p></div>";
    }).join("");
    var rentBtn = status === "Tersedia"
      ? '<button class="btn block" data-action="rent-now" data-id="' + esc(a.id) + '">Sewa sekarang →</button>'
      : '<button class="btn block" disabled>Sedang ' + esc(status.toLowerCase()) + "</button>";
    return customerShell("katalog",
      '<p class="breadcrumb"><a href="#/katalog">Katalog</a> / ' + esc(a.game) + " / Detail akun</p>" +
      '<div class="detail-layout"><div>' + cover(a, "large", a.rank.toUpperCase() + " · AKUN PILIHAN") +
      '<h2 class="section-title" style="margin-top:34px">Tentang penyewaan</h2>' +
      '<p class="muted" style="max-width:430px">Pilih durasi sewa dan lakukan pembayaran. Informasi akun akan tersedia setelah pembayaran diverifikasi admin.</p></div>' +
      '<section class="card info-card">' + badge(status) +
      "<h1>" + esc(a.game) + " · " + esc(a.rank) + "</h1>" +
      '<p class="account-id">ID AKUN #' + esc(a.id) + "</p>" +
      '<p class="big-price">' + rp(a.price) + " <span>/ hari</span></p>" +
      '<hr class="divider"><h2>Tentang akun</h2><p class="about">' + esc(a.about) + "</p>" +
      "<h2>Detail &amp; item</h2><div class='spec-grid'>" + specHtml + "</div>" +
      '<div style="margin-top:34px">' + rentBtn + "</div>" +
      '<p class="rent-note">Detail login diberikan setelah pembayaran disetujui.</p>' +
      "</section></div>");
  }
  function checkoutAccount() { return accountById(state.checkout.accountId); }
  function checkoutTotal() { return checkoutAccount().price * state.checkout.duration; }
  function viewCheckout() {
    var a = checkoutAccount(), c = state.checkout;
    var durations = [1, 2, 3, 5, 7, 14, 30].map(function (d) {
      return '<option value="' + d + '"' + (c.duration === d ? " selected" : "") + ">" + d + " hari</option>";
    }).join("");
    return customerShell("katalog",
      pageHead("Langkah 1 dari 2", "Checkout", "Periksa detail sewa sebelum melanjutkan pembayaran.") +
      '<div class="two-col"><section class="card panel"><h2>Detail penyewaan</h2>' +
      '<p style="font-weight:600;margin-bottom:14px">Akun yang dipilih</p>' +
      '<div class="selected-account">' + cover(a, "small", a.rank.toUpperCase()) +
      "<div><h3>" + esc(a.game) + " · " + esc(a.rank) + '</h3><p class="spec">' + esc(a.specLine) + "</p>" +
      '<p class="price">' + rp(a.price) + " / hari</p></div></div>" +
      '<div class="form-grid" style="margin-top:26px">' +
      field("duration", "Durasi sewa", '<select class="input" id="duration">' + durations + "</select>") +
      field("start-date", "Tanggal mulai", '<input class="input" id="start-date" type="date" value="' + esc(c.date) + '">') +
      "</div>" +
      '<p class="end-note" id="end-note">Masa sewa berakhir pada ' + fmtDateLong(addDays(c.date, c.duration)) + ", 12.00 WIB.</p>" +
      '<div class="note"><span aria-hidden="true">ⓘ</span><span>Informasi akun diberikan setelah pembayaran diverifikasi.</span></div>' +
      "</section>" +
      '<aside class="card panel"><h2>Ringkasan pembayaran</h2>' +
      '<div class="summary-row"><span class="muted" id="sum-label">Harga sewa × ' + c.duration + ' hari</span><span id="sum-price">' + rp(checkoutTotal()) + "</span></div>" +
      '<div class="summary-row"><span class="muted">Biaya layanan</span><span>Rp 0</span></div>' +
      '<hr class="divider" style="margin:12px 0">' +
      '<div class="summary-row total"><span>Total pembayaran</span><span class="amount" id="sum-total">' + rp(checkoutTotal()) + "</span></div>" +
      '<button class="btn block" data-action="checkout-continue" style="margin-top:22px">Lanjut ke pembayaran →</button>' +
      '<p class="terms">Dengan melanjutkan, kamu menyetujui ketentuan sewa.</p></aside></div>');
  }
  function qrPattern() {
    var seed = 24061, cells = "";
    function rnd() { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; }
    for (var y = 0; y < 25; y++) for (var x = 0; x < 25; x++) {
      var finder = (x < 7 && y < 7) || (x > 17 && y < 7) || (x < 7 && y > 17);
      var on;
      if (finder) {
        var fx = x > 17 ? x - 18 : x, fy = y > 17 ? y - 18 : y;
        on = fx === 0 || fx === 6 || fy === 0 || fy === 6 || (fx >= 2 && fx <= 4 && fy >= 2 && fy <= 4);
      } else on = rnd() > 0.52;
      cells += '<i class="' + (on ? "on" : "") + '"></i>';
    }
    return '<div class="qr-grid" role="img" aria-label="Pola kode QRIS contoh (dekoratif, tidak untuk pembayaran sungguhan)">' + cells + "</div>";
  }
  function viewPembayaran(method) {
    var a = checkoutAccount(), c = state.checkout, total = checkoutTotal();
    state.checkout.method = method;
    var instructions = method === "QRIS"
      ? "1. Pindai kode QRIS PANJI MARKET di aplikasi pembayaran<br>2. Bayar tepat <strong>" + rp(total) + "</strong> dan simpan bukti pembayaran<br>3. Admin akan memverifikasi pembayaranmu"
      : "1. Transfer tepat <strong>" + rp(total) + "</strong> ke DANA 0812 3456 7890<br>2. Simpan bukti transfer dan unggah di bawah ini<br>3. Admin akan memverifikasi pembayaranmu";
    var qr = method === "QRIS"
      ? '<div class="qr-box">' + qrPattern() + '<p class="qr-cap">Kode QRIS contoh untuk tampilan — bukan kode pembayaran sungguhan.</p></div>'
      : "";
    return customerShell("katalog",
      pageHead("Langkah 2 dari 2", "Pembayaran", "Pilih metode pembayaran dan unggah bukti transfer.") +
      '<div class="two-col"><section class="card panel"><h2>Pilih metode pembayaran</h2>' +
      '<button type="button" class="method-card' + (method === "DANA" ? " selected" : "") + '" data-action="pay-method" data-method="DANA" aria-pressed="' + (method === "DANA") + '">' +
      '<input type="radio" name="method" ' + (method === "DANA" ? "checked" : "") + ' tabindex="-1" aria-hidden="true">' +
      "<span><h3>DANA</h3><p>Transfer ke dompet digital</p></span></button>" +
      '<button type="button" class="method-card' + (method === "QRIS" ? " selected" : "") + '" data-action="pay-method" data-method="QRIS" aria-pressed="' + (method === "QRIS") + '">' +
      '<input type="radio" name="method" ' + (method === "QRIS" ? "checked" : "") + ' tabindex="-1" aria-hidden="true">' +
      "<span><h3>QRIS</h3><p>Bayar dengan aplikasi yang mendukung QRIS</p></span></button>" +
      '<h2 style="font-size:16px;margin-top:28px">Instruksi pembayaran</h2>' +
      '<div class="qr-flex"><p class="instructions" style="flex:1;min-width:250px">' + instructions + "</p>" + qr + "</div>" +
      '<p style="font-weight:600;margin-bottom:12px">Bukti pembayaran</p>' +
      '<label class="upload" id="upload-zone" for="proof-file"><span class="up-icon" aria-hidden="true">↑</span>' +
      '<span class="up-title">Pilih file bukti pembayaran</span><br><span class="up-sub">JPG atau PNG, maks. 5 MB</span></label>' +
      '<input type="file" id="proof-file" accept="image/jpeg,image/png" class="sr-only" style="position:absolute;opacity:0;pointer-events:none" aria-label="Unggah bukti pembayaran">' +
      '<div class="upload-preview" id="proof-preview"></div>' +
      '<button class="btn block" data-action="submit-proof" style="margin-top:26px">Kirim bukti pembayaran</button>' +
      "</section>" +
      '<aside class="card panel"><p class="muted">Total yang harus dibayar</p>' +
      '<p class="total-big">' + rp(total) + "</p><hr class='divider'>" +
      '<div class="summary-row" style="margin-top:12px"><span style="font-weight:600">' + esc(a.game) + " · " + esc(a.rank) + "</span></div>" +
      '<p class="muted small">' + c.duration + " hari • " + fmtDateLong(c.date) + "</p>" +
      '<p class="muted small" style="margin-top:26px">No. pesanan #' + esc(c.orderId) + "</p></aside></div>");
  }
  function viewMenunggu() {
    var a = checkoutAccount(), c = state.checkout;
    return customerShell("pesanan-saya",
      '<section class="card waiting-card"><div class="waiting-icon" aria-hidden="true">◷</div>' +
      "<h1>Menunggu verifikasi</h1>" +
      "<p>Bukti pembayaranmu sudah dikirim. Admin akan memeriksanya sebelum informasi akun tersedia.</p>" +
      badge("Menunggu") +
      '<div class="order-summary-box"><p class="t">#' + esc(c.orderId) + " · " + esc(a.game) + " · " + esc(a.rank) + "</p>" +
      '<p class="s">' + c.duration + " hari • " + rp(checkoutTotal()) + "</p></div>" +
      '<a class="btn" href="#/pesanan-saya" style="min-width:min(400px,100%);height:50px">Lihat pesanan saya</a></section>');
  }

  /* ---------- pelanggan: pesanan, detail sewa, profil ---------- */
  var orderTab = "Semua";
  function myOrderDetailHref(o) {
    if (o.status === "Menunggu") return "#/menunggu-verifikasi";
    if (o.id === "PM-24061") return "#/detail-sewa-disetujui";
    return "#/detail-sewa?id=" + encodeURIComponent(o.id);
  }
  function orderRowsHtml() {
    var list = state.myOrders.filter(function (o) { return orderTab === "Semua" || o.status === orderTab; });
    if (!list.length) return '<div class="empty"><span class="big" aria-hidden="true">▤</span>Belum ada pesanan dengan status ' + esc(orderTab.toLowerCase()) + ".</div>";
    return list.map(function (o) {
      return '<div class="order-row"><span class="oid">#' + esc(o.id) + '</span>' +
        '<span class="oname">' + esc(o.game) + " · " + esc(o.rank) + "</span>" +
        '<span class="odate">' + esc(o.date) + '</span><span class="ototal">' + rp(o.total) + "</span>" +
        "<span>" + badge(o.status) + '</span><a class="link" href="' + myOrderDetailHref(o) + '">Detail</a></div>';
    }).join("");
  }
  function viewPesananSaya() {
    var tabs = ["Semua pesanan", "Menunggu", "Aktif", "Selesai"].map(function (t) {
      var key = t === "Semua pesanan" ? "Semua" : t;
      return '<button data-action="order-tab" data-tab="' + key + '" class="' + (orderTab === key ? "active" : "") + '">' + t + "</button>";
    }).join("");
    return customerShell("pesanan-saya",
      pageHead("Aktivitas", "Pesanan saya", "Pantau status pembayaran dan masa sewa akunmu.") +
      '<section class="card"><div class="tabs" role="tablist">' + tabs + "</div>" +
      '<div id="order-rows">' + orderRowsHtml() + "</div></section>");
  }
  var RENTAL_INFO = {
    "PM-24061": { game: "Mobile Legends", rank: "Mythic 45", start: "24 Jun 2025, 12.00", end: "25 Juni 2025, 12.00 WIB", endShort: "25 Jun 2025, 12.00", total: 35000, status: "Aktif" },
    "PM-23987": { game: "Valorant", rank: "Diamond 2", start: "18 Jun 2025, 12.00", end: "19 Juni 2025, 12.00 WIB", endShort: "19 Jun 2025, 12.00", total: 45000, status: "Aktif" },
    "PM-23814": { game: "Genshin Impact", rank: "AR 60", start: "12 Jun 2025, 12.00", end: "13 Juni 2025, 12.00 WIB", endShort: "13 Jun 2025, 12.00", total: 40000, status: "Selesai" }
  };
  function viewDetailSewa(orderId) {
    var info = RENTAL_INFO[orderId] || RENTAL_INFO["PM-23987"];
    var mine = state.myOrders.filter(function (o) { return o.id === orderId; })[0];
    var status = mine ? mine.status : info.status;
    var active = status === "Aktif";
    var loginBlock = active
      ? '<hr class="divider"><h2>Informasi login</h2>' +
        field("rental-username", "Username",
          '<div class="login-info-row"><input class="input" id="rental-username" value="player_panji_09" readonly>' +
          '<button type="button" class="btn outline copy-btn" data-action="copy-text" data-copy="player_panji_09">Salin</button></div>') +
        field("rental-password", "Password",
          '<div class="login-info-row"><div class="input-wrap" style="flex:1"><input class="input" id="rental-password" type="password" value="panji09demo" readonly style="padding-right:48px">' +
          '<button type="button" class="eye-btn" data-action="toggle-pw" data-target="rental-password" aria-label="Tampilkan atau sembunyikan password">◉</button></div>' +
          '<button type="button" class="btn outline copy-btn" data-action="copy-text" data-copy="panji09demo">Salin</button></div>') +
        '<div class="note"><span aria-hidden="true">ⓘ</span><span>Jangan bagikan informasi akun kepada orang lain.</span></div>'
      : '<hr class="divider"><div class="note" style="margin-top:24px"><span aria-hidden="true">ⓘ</span>' +
        "<span>Masa sewa sudah selesai, informasi login tidak lagi ditampilkan.</span></div>";
    return customerShell("pesanan-saya",
      pageHead("Pesanan #" + orderId, "Detail sewa",
        active ? "Informasi akun tersedia karena pembayaran telah disetujui." : "Ringkasan pesanan sewa akunmu.") +
      '<div class="two-col"><section class="card panel">' + badge(status) +
      '<h2 style="font-size:24px;margin:18px 0 8px">' + esc(info.game) + " · " + esc(info.rank) + "</h2>" +
      '<p class="muted" style="margin-bottom:24px">Berakhir ' + esc(info.end) + "</p>" + loginBlock + "</section>" +
      '<aside class="card panel"><h2>Ringkasan sewa</h2>' +
      '<div class="kv-row"><span class="k">Status pembayaran</span><span class="v">Disetujui</span></div>' +
      '<div class="kv-row"><span class="k">Mulai sewa</span><span class="v">' + esc(info.start) + "</span></div>" +
      '<div class="kv-row"><span class="k">Batas waktu</span><span class="v">' + esc(info.endShort) + "</span></div>" +
      '<div class="kv-row" style="border-bottom:none"><span class="k">Total</span><span class="v">' + rp(info.total) + "</span></div>" +
      "</aside></div>");
  }
  function viewProfil() {
    var p = state.profile;
    return customerShell("profil",
      pageHead("Pengaturan", "Profil saya", "Kelola informasi pribadi dan keamanan akunmu.") +
      '<div class="profile-layout"><aside class="card profile-menu">' +
      '<button class="active" data-action="profile-menu" data-target="data-pribadi">Data pribadi</button>' +
      '<button data-action="profile-menu" data-target="keamanan">Ubah password</button>' +
      '<button class="logout" data-action="logout">Keluar</button></aside>' +
      '<section class="card panel" id="data-pribadi"><h2 style="margin-bottom:6px">Data pribadi</h2>' +
      '<p class="muted" style="margin-bottom:28px">Perbarui informasi yang terhubung ke akunmu.</p>' +
      '<form id="form-profil" novalidate><div class="form-grid">' +
      field("profil-nama", "Nama lengkap", '<input class="input" id="profil-nama" value="' + esc(p.name) + '" autocomplete="name">') +
      field("profil-email", "Email", '<input class="input" id="profil-email" type="email" value="' + esc(p.email) + '" autocomplete="email">') +
      field("profil-hp", "Nomor HP", '<input class="input" id="profil-hp" type="tel" value="' + esc(p.phone) + '" autocomplete="tel">') +
      "</div>" + '<button class="btn" type="submit" style="min-width:220px">Simpan perubahan</button></form>' +
      '<hr class="divider" style="margin:36px 0">' +
      '<div id="keamanan"><h2 style="font-size:17px;margin-bottom:6px">Keamanan akun</h2>' +
      '<p class="muted" style="margin-bottom:22px">Perbarui password secara berkala untuk menjaga akunmu.</p>' +
      '<button class="btn outline" data-action="show-change-password" id="btn-ubah-password">Ubah password</button>' +
      '<form id="form-password" novalidate style="display:none;margin-top:8px">' +
      field("pw-lama", "Password saat ini", passwordInput("pw-lama", "Masukkan password saat ini")) +
      '<div class="form-grid">' +
      field("pw-baru", "Password baru", passwordInput("pw-baru", "Minimal 8 karakter", "new-password")) +
      field("pw-konfirmasi", "Konfirmasi password baru", passwordInput("pw-konfirmasi", "Ulangi password baru", "new-password")) +
      "</div>" + '<button class="btn" type="submit">Simpan password</button></form></div></section></div>');
  }

  /* ---------- admin: kerangka ---------- */
  var ADMIN_NAV = [
    ["dashboard", "▦", "Dashboard"], ["manajemen-akun", "▣", "Manajemen akun"],
    ["manajemen-pesanan", "≡", "Pesanan"], ["verifikasi-pembayaran", "✓", "Verifikasi pembayaran"],
    ["pelanggan", "♙", "Pelanggan"], ["pengembalian-akun", "↺", "Pengembalian akun"],
    ["laporan", "▥", "Laporan"]
  ];
  function adminShell(active, content) {
    var nav = ADMIN_NAV.map(function (n) {
      return '<a href="#/admin/' + n[0] + '" class="' + (active === n[0] ? "active" : "") + '">' +
        '<span class="ic" aria-hidden="true">' + n[1] + "</span>" + n[2] + "</a>";
    }).join("");
    return '<div class="admin-layout"><div class="sidebar-overlay" data-action="close-sidebar"></div>' +
      '<aside class="sidebar" id="admin-sidebar">' + logo("#/admin/dashboard") +
      '<p class="panel-label">ADMIN PANEL</p><nav aria-label="Navigasi admin">' + nav + "</nav>" +
      '<div class="sidebar-foot"><span class="avatar" aria-hidden="true">A</span>' +
      '<span><span class="name">Admin Panji</span><br><a href="#/admin/masuk">Keluar</a></span></div></aside>' +
      '<div class="admin-main"><header class="admin-topbar">' +
      '<span style="display:flex;align-items:center;gap:14px">' +
      '<button class="hamburger" data-action="open-sidebar" aria-label="Buka menu admin">☰</button>' +
      '<span class="title">Panel administrasi</span></span>' +
      '<span class="who">Admin Panji ▾</span></header>' +
      '<main class="admin-content">' + content + "</main></div></div>";
  }
  function adminHead(title, sub, actionHtml) {
    return '<div class="admin-head"><div class="page-head"><h1>' + esc(title) + "</h1><p>" + esc(sub) + "</p></div>" +
      (actionHtml || "") + "</div>";
  }
  function tableFoot(count) {
    return '<div class="table-foot"><span>Menampilkan ' + count + ' data</span><span aria-hidden="true">‹ &nbsp;1&nbsp; ›</span></div>';
  }
  function viewAdminDashboard() {
    var d = window.PM_DATA.dashboard;
    var waiting = state.orders.filter(function (o) { return o.status === "Menunggu"; }).length;
    var activeReturns = state.returns.filter(function (r) { return r.status === "Aktif"; }).length;
    var stats = d.stats.map(function (s, i) {
      var note = s.note, cls = "note";
      if (i === 2) { note = (5 + waiting) + " perlu diverifikasi"; cls = "note warn"; }
      return '<div class="card stat-card"><p class="label">' + esc(s.label) + '</p><p class="value">' + esc(s.value) +
        '</p><span class="' + cls + '">' + esc(note) + "</span></div>";
    }).join("");
    var chart = d.chart.map(function (b) {
      return '<div class="bar-wrap"><div class="bar" style="height:' + b.height + 'px" title="' + b.day + '"></div>' +
        '<span class="day">' + b.day + "</span></div>";
    }).join("");
    var recent = state.orders[0];
    return adminShell("dashboard",
      adminHead("Dashboard", "Selamat datang kembali. Berikut ringkasan bisnismu hari ini.") +
      '<div class="stats-grid">' + stats + "</div>" +
      '<div class="dashboard-grid"><section class="card chart-card"><h2>Pendapatan</h2>' +
      '<p class="sub">7 hari terakhir</p><div class="chart" role="img" aria-label="Grafik batang pendapatan 7 hari terakhir">' + chart + "</div></section>" +
      '<section class="card attention-card"><h2>Perlu perhatian</h2>' +
      '<p class="att-title">' + (5 + waiting) + ' pembayaran menunggu</p><p>Periksa bukti pembayaran pelanggan.</p>' +
      '<a class="btn" href="#/admin/verifikasi-pembayaran">Verifikasi sekarang</a>' +
      '<p class="att-title">' + (2 + activeReturns) + ' sewa segera berakhir</p>' +
      '<a class="link att-link" href="#/admin/pengembalian-akun">Lihat pengembalian akun →</a></section></div>' +
      '<h2 class="section-title" style="margin-top:0">Pesanan terbaru</h2>' +
      '<section class="card recent-row"><span class="oid">#' + esc(recent.id) + "</span>" +
      '<span class="who">' + esc(recent.customer) + " · " + esc(recent.game) + "</span>" +
      badge(recent.status) +
      '<a class="btn outline small" href="#/admin/manajemen-pesanan" style="min-width:145px;height:40px">Lihat detail</a></section>');
  }

  /* ---------- admin: tabel-tabel ---------- */
  var adminFilter = { akunQ: "", akunGame: "", akunStatus: "", pesananQ: "", pesananStatus: "",
    pelangganQ: "", kembaliQ: "", kembaliStatus: "" };
  function toolbar(searchId, placeholder, selectsHtml) {
    return '<div class="toolbar"><label class="search"><span aria-hidden="true">⌕</span>' +
      '<input type="search" id="' + searchId + '" placeholder="' + esc(placeholder) + '" aria-label="' + esc(placeholder) + '"></label>' +
      (selectsHtml || "") + "</div>";
  }
  function statusOptions(current, list) {
    return '<option value="">Semua status ⌄</option>' + list.map(function (s) {
      return '<option value="' + s + '"' + (current === s ? " selected" : "") + ">" + s + "</option>";
    }).join("");
  }
  function akunRowsHtml() {
    var q = adminFilter.akunQ.toLowerCase();
    var list = state.accounts.filter(function (a) {
      return (!q || (a.id + " " + a.game + " " + a.rank).toLowerCase().indexOf(q) !== -1) &&
        (!adminFilter.akunGame || a.game === adminFilter.akunGame) &&
        (!adminFilter.akunStatus || displayStatus(a, true) === adminFilter.akunStatus);
    });
    if (!list.length) return '<tr><td colspan="6"><div class="empty">Tidak ada akun yang cocok.</div></td></tr>';
    return list.map(function (a) {
      return "<tr><td class='strong'>#" + esc(a.id) + "</td><td>" + esc(a.game) + "</td><td>" + esc(a.rank) +
        "</td><td>" + rp(a.price) + "</td><td>" + badge(displayStatus(a, true)) + "</td>" +
        '<td><span class="row-actions"><a class="text-btn" href="#/admin/form-akun?id=' + encodeURIComponent(a.id) + '">Edit</a>' +
        '<span class="muted" aria-hidden="true">·</span>' +
        '<button class="text-btn danger" data-action="delete-account" data-id="' + esc(a.id) + '">Hapus</button></span></td></tr>';
    }).join("");
  }
  function viewAdminAkun() {
    var gameOpts = '<option value="">Semua game ⌄</option>' + window.PM_DATA.games.map(function (g) {
      return '<option value="' + esc(g.name) + '">' + esc(g.name) + "</option>";
    }).join("");
    return adminShell("manajemen-akun",
      adminHead("Manajemen akun", "Kelola akun game yang tersedia untuk disewa.",
        '<a class="btn" href="#/admin/form-akun" style="margin-top:36px;height:46px;min-width:160px">+ Tambah akun</a>') +
      toolbar("filter-akun-q", "Cari nama akun atau game...",
        '<select id="filter-akun-game" aria-label="Filter game">' + gameOpts + "</select>" +
        '<select id="filter-akun-status" aria-label="Filter status">' + statusOptions("", ["Tersedia", "Disewa", "Nonaktif"]) + "</select>") +
      '<section class="card table-card"><div class="table-scroll"><table><thead><tr>' +
      "<th>ID Akun</th><th>Game / Akun</th><th>Rank</th><th>Harga / Hari</th><th>Status</th><th>Aksi</th>" +
      '</tr></thead><tbody id="akun-rows">' + akunRowsHtml() + "</tbody></table></div>" +
      '<div id="akun-foot">' + tableFoot(state.accounts.length) + "</div></section>");
  }
  function viewAdminFormAkun(params) {
    var editing = params.id ? accountById(params.id) : null;
    var a = editing || { game: "", rank: "", level: "", price: "", about: "", itemsText: "", status: "Tersedia" };
    var itemsText = editing ? (a.items || []).map(function (i) { return i[1]; }).join(", ") : "";
    var gameOpts = '<option value="">Pilih game ⌄</option>' + window.PM_DATA.games.map(function (g) {
      return '<option value="' + esc(g.name) + '"' + (a.game === g.name ? " selected" : "") + ">" + esc(g.name) + "</option>";
    }).join("");
    return adminShell("manajemen-akun",
      adminHead(editing ? "Edit akun game" : "Tambah akun game", "Lengkapi informasi akun untuk ditampilkan di katalog.") +
      '<form class="card form-card" id="form-akun" data-editing="' + esc(editing ? editing.id : "") + '" novalidate>' +
      '<div class="form-grid">' +
      field("akun-game", "Nama game", '<select class="input" id="akun-game">' + gameOpts + "</select>") +
      field("akun-rank", "Nama akun / rank", '<input class="input" id="akun-rank" placeholder="Contoh: Mythic 45" value="' + esc(a.rank) + '">') +
      field("akun-level", "Level", '<input class="input" id="akun-level" placeholder="Contoh: 72" value="' + esc(a.level) + '" inputmode="numeric">') +
      field("akun-harga", "Harga per hari", '<input class="input" id="akun-harga" placeholder="Rp 35.000" value="' + (editing ? esc(rp(a.price)) : "") + '" inputmode="numeric">') +
      "</div>" +
      field("akun-deskripsi", "Deskripsi", '<input class="input" id="akun-deskripsi" placeholder="Jelaskan keunggulan akun" value="' + esc(editing ? a.about : "") + '">') +
      field("akun-item", "Item dan skin", '<input class="input" id="akun-item" placeholder="Contoh: 118 hero, 86 skin" value="' + esc(itemsText) + '">') +
      '<div class="form-grid">' +
      field("akun-status", "Status", '<select class="input" id="akun-status">' +
        ["Tersedia", "Disewa", "Nonaktif"].map(function (s) {
          return '<option value="' + s + '"' + (a.status === s ? " selected" : "") + ">" + s + "</option>";
        }).join("") + "</select>") +
      field("akun-foto", "Foto akun",
        '<label class="input" for="akun-foto" style="display:flex;align-items:center;cursor:pointer;color:var(--muted)" id="akun-foto-label">Pilih gambar</label>' +
        '<input type="file" id="akun-foto" accept="image/*" style="position:absolute;opacity:0;pointer-events:none">') +
      "</div>" +
      '<div class="form-actions"><a class="btn outline" href="#/admin/manajemen-akun">Batal</a>' +
      '<button class="btn" type="submit">Simpan akun</button></div></form>');
  }
  function pesananRowsHtml() {
    var q = adminFilter.pesananQ.toLowerCase();
    var list = state.orders.filter(function (o) {
      return (!q || (o.id + " " + o.customer + " " + o.game).toLowerCase().indexOf(q) !== -1) &&
        (!adminFilter.pesananStatus || o.status === adminFilter.pesananStatus);
    });
    if (!list.length) return '<tr><td colspan="6"><div class="empty">Tidak ada pesanan yang cocok.</div></td></tr>';
    return list.map(function (o) {
      return "<tr><td class='strong'>#" + esc(o.id) + "</td><td>" + esc(o.customer) + "</td><td>" + esc(o.game) +
        "</td><td>" + rp(o.total) + "</td><td>" + badge(o.status) + "</td>" +
        '<td><button class="text-btn" data-action="order-detail" data-id="' + esc(o.id) + '">Detail</button></td></tr>';
    }).join("");
  }
  function viewAdminPesanan() {
    return adminShell("manajemen-pesanan",
      adminHead("Manajemen pesanan", "Pantau dan kelola seluruh transaksi penyewaan.") +
      toolbar("filter-pesanan-q", "Cari ID pesanan atau pelanggan...",
        '<select id="filter-pesanan-status" aria-label="Filter status">' + statusOptions("", ["Menunggu", "Aktif", "Selesai", "Ditolak"]) + "</select>" +
        '<select aria-label="Filter tanggal"><option>Semua tanggal ⌄</option><option>Hari ini</option><option>Bulan ini</option></select>') +
      '<section class="card table-card"><div class="table-scroll"><table><thead><tr>' +
      "<th>Pesanan</th><th>Pelanggan</th><th>Akun</th><th>Total</th><th>Status</th><th>Aksi</th>" +
      '</tr></thead><tbody id="pesanan-rows">' + pesananRowsHtml() + "</tbody></table></div>" +
      tableFoot(state.orders.length) + "</section>");
  }
  function viewAdminVerifikasi() {
    var o = state.orders.filter(function (x) { return x.id === state.checkout.orderId; })[0] || state.orders[0];
    var pending = o.status === "Menunggu";
    var actions = pending
      ? '<div class="verify-actions"><button class="btn danger-outline" data-action="reject-payment" data-id="' + esc(o.id) + '">Tolak pembayaran</button>' +
        '<button class="btn" data-action="approve-payment" data-id="' + esc(o.id) + '">Setujui pembayaran</button></div>'
      : '<div class="note" style="margin-top:28px"><span aria-hidden="true">ⓘ</span><span>Pembayaran pesanan ini sudah diproses dengan status <strong>' + esc(o.status) + "</strong>.</span></div>";
    return adminShell("verifikasi-pembayaran",
      adminHead("Verifikasi pembayaran", "Periksa bukti pembayaran sebelum menyetujui pesanan.") +
      '<div class="verify-layout"><section class="card panel">' + badge(o.status) +
      '<h2 style="font-size:22px;margin:20px 0 14px">Pesanan #' + esc(o.id) + "</h2>" +
      '<div class="kv-row"><span class="k">Pelanggan</span><span class="v">' + esc(o.customer) + "</span></div>" +
      '<div class="kv-row"><span class="k">Akun</span><span class="v">' + esc(o.game) + " · " + esc(o.rank) + "</span></div>" +
      '<div class="kv-row"><span class="k">Metode</span><span class="v">' + esc(o.method) + "</span></div>" +
      '<div class="kv-row"><span class="k">Tanggal</span><span class="v">24 Juni 2025, 12.15 WIB</span></div>' +
      '<div class="kv-row"><span class="k">Nominal</span><span class="v">' + rp(o.total) + "</span></div>" +
      actions + "</section>" +
      '<aside class="card panel"><h2 style="font-size:17px">Bukti pembayaran</h2>' +
      '<div class="proof-preview"><p class="brand">' + esc(o.method) + '</p><p class="ok">Transfer berhasil</p>' +
      '<p class="when">24 Juni 2025 • 12.15 WIB</p><hr class="divider">' +
      '<p class="amt-label">Total pembayaran</p><p class="amt">' + rp(o.total) + "</p>" +
      '<p class="recv-label">Penerima</p><p class="recv">PANJI MARKET</p></div>' +
      '<p class="muted small" style="margin-top:18px">Pastikan nominal dan penerima sesuai.</p></aside></div>');
  }
  function pelangganRowsHtml() {
    var q = adminFilter.pelangganQ.toLowerCase();
    var list = state.customers.filter(function (c) {
      return !q || (c.name + " " + c.email + " " + c.phone).toLowerCase().indexOf(q) !== -1;
    });
    if (!list.length) return '<tr><td colspan="6"><div class="empty">Tidak ada pelanggan yang cocok.</div></td></tr>';
    return list.map(function (c) {
      return "<tr><td class='strong'>#" + esc(c.id) + "</td><td>" + esc(c.name) + "</td><td>" + esc(c.email) +
        "</td><td>" + esc(c.phone) + "</td><td>" + c.transactions + ' pesanan</td>' +
        '<td><button class="text-btn" data-action="customer-history" data-id="' + esc(c.id) + '">Lihat riwayat</button></td></tr>';
    }).join("");
  }
  function viewAdminPelanggan() {
    return adminShell("pelanggan",
      adminHead("Manajemen pelanggan", "Lihat data pelanggan dan riwayat transaksinya.") +
      toolbar("filter-pelanggan-q", "Cari nama, email, atau nomor HP...") +
      '<section class="card table-card"><div class="table-scroll"><table><thead><tr>' +
      "<th>ID</th><th>Nama</th><th>Email</th><th>Nomor HP</th><th>Transaksi</th><th>Aksi</th>" +
      '</tr></thead><tbody id="pelanggan-rows">' + pelangganRowsHtml() + "</tbody></table></div>" +
      tableFoot(state.customers.length) + "</section>");
  }
  function kembaliRowsHtml() {
    var q = adminFilter.kembaliQ.toLowerCase();
    var list = state.returns.filter(function (r) {
      return (!q || (r.id + " " + r.game + " " + r.customer).toLowerCase().indexOf(q) !== -1) &&
        (!adminFilter.kembaliStatus || r.status === adminFilter.kembaliStatus);
    });
    if (!list.length) return '<tr><td colspan="6"><div class="empty">Tidak ada data pengembalian yang cocok.</div></td></tr>';
    return list.map(function (r) {
      var label = r.status === "Aktif" ? "Kelola" : "Lihat";
      return "<tr><td class='strong'>#" + esc(r.id) + "</td><td>" + esc(r.game) + "</td><td>" + esc(r.customer) +
        "</td><td>" + esc(r.ends) + "</td><td>" + badge(r.status) + "</td>" +
        '<td><button class="text-btn" data-action="return-manage" data-id="' + esc(r.id) + '">' + label + "</button></td></tr>";
    }).join("");
  }
  function viewAdminPengembalian() {
    return adminShell("pengembalian-akun",
      adminHead("Pengembalian akun", "Kelola masa sewa dan ketersediaan akun.") +
      toolbar("filter-kembali-q", "Cari akun atau ID pesanan...",
        '<select id="filter-kembali-status" aria-label="Filter masa sewa"><option value="">Semua masa sewa ⌄</option>' +
        '<option value="Aktif">Aktif</option><option value="Selesai">Selesai</option></select>') +
      '<section class="card table-card"><div class="table-scroll"><table><thead><tr>' +
      "<th>Pesanan</th><th>Akun</th><th>Pelanggan</th><th>Berakhir</th><th>Status</th><th>Aksi</th>" +
      '</tr></thead><tbody id="kembali-rows">' + kembaliRowsHtml() + "</tbody></table></div>" +
      tableFoot(state.returns.length) + "</section>");
  }
  function viewAdminLaporan() {
    var r = window.PM_DATA.report;
    var stats = r.stats.map(function (s) {
      return '<div class="card stat-card" style="min-height:120px"><p class="label">' + esc(s.label) +
        '</p><p class="value" style="margin-bottom:0">' + esc(s.value) + "</p></div>";
    }).join("");
    var rows = r.rows.map(function (row) {
      return "<tr><td>" + esc(row.date) + "</td><td class='strong'>#" + esc(row.id) + "</td><td>" + esc(row.game) +
        "</td><td>" + esc(row.method) + "</td><td>" + rp(row.total) + "</td></tr>";
    }).join("");
    return adminShell("laporan",
      adminHead("Laporan", "Ringkasan transaksi dan pendapatan bisnis.",
        '<button class="btn" data-action="export-report" style="margin-top:36px;height:46px;min-width:175px">↓ &nbsp;Ekspor laporan</button>') +
      '<div class="report-stats">' + stats + "</div>" +
      '<div class="period-bar"><span class="muted">Periode:</span>' +
      '<select id="report-period" aria-label="Periode laporan"><option>' + esc(r.period) + ' ▦</option><option>Semua periode</option></select></div>' +
      '<section class="card table-card"><h2 style="font-size:17px;font-weight:700;padding:24px 24px 4px">Transaksi terbaru</h2>' +
      '<div class="table-scroll"><table style="min-width:640px"><thead><tr>' +
      "<th>Tanggal</th><th>ID Pesanan</th><th>Akun</th><th>Metode</th><th>Total</th>" +
      "</tr></thead><tbody>" + rows + "</tbody></table></div></section>");
  }

  /* ---------- router ---------- */
  var ROUTES = {
    "masuk": ["Masuk", function () { return viewMasuk(); }],
    "daftar": ["Daftar Akun", function () { return viewDaftar(); }],
    "lupa-password": ["Lupa Password", function () { return viewLupaPassword(); }],
    "beranda": ["Beranda", function () { return viewBeranda(); }],
    "katalog": ["Katalog", function () { return viewKatalog(); }],
    "detail-akun": ["Detail Akun", function (p) { return viewDetailAkun(p); }],
    "checkout": ["Checkout", function () { return viewCheckout(); }],
    "pembayaran": ["Pembayaran", function () { return viewPembayaran("DANA"); }],
    "pembayaran-qris": ["Pembayaran QRIS", function () { return viewPembayaran("QRIS"); }],
    "menunggu-verifikasi": ["Menunggu Verifikasi", function () { return viewMenunggu(); }],
    "pesanan-saya": ["Pesanan Saya", function () { return viewPesananSaya(); }],
    "detail-sewa": ["Detail Sewa", function (p) { return viewDetailSewa(p.id || "PM-23987"); }],
    "detail-sewa-disetujui": ["Detail Sewa", function () { return viewDetailSewa("PM-24061"); }],
    "profil": ["Profil Saya", function () { return viewProfil(); }],
    "admin/masuk": ["Portal Admin", function () { return viewAdminMasuk(); }],
    "admin/dashboard": ["Dashboard Admin", function () { return viewAdminDashboard(); }],
    "admin/manajemen-akun": ["Manajemen Akun", function () { return viewAdminAkun(); }],
    "admin/form-akun": ["Form Akun", function (p) { return viewAdminFormAkun(p); }],
    "admin/manajemen-pesanan": ["Manajemen Pesanan", function () { return viewAdminPesanan(); }],
    "admin/verifikasi-pembayaran": ["Verifikasi Pembayaran", function () { return viewAdminVerifikasi(); }],
    "admin/pelanggan": ["Manajemen Pelanggan", function () { return viewAdminPelanggan(); }],
    "admin/pengembalian-akun": ["Pengembalian Akun", function () { return viewAdminPengembalian(); }],
    "admin/laporan": ["Laporan", function () { return viewAdminLaporan(); }]
  };
  function parseHash() {
    var raw = location.hash.replace(/^#\/?/, "");
    var parts = raw.split("?");
    var params = {};
    if (parts[1]) parts[1].split("&").forEach(function (kv) {
      var pair = kv.split("=");
      params[decodeURIComponent(pair[0])] = decodeURIComponent(pair[1] || "");
    });
    return { path: parts[0] || "masuk", params: params };
  }
  function render() {
    var route = parseHash();
    var entry = ROUTES[route.path] || ROUTES["masuk"];
    document.title = entry[0] + " — PANJI MARKET";
    document.body.classList.toggle("no-bottomnav",
      /^(masuk|daftar|lupa-password|admin\/)/.test(route.path));
    document.getElementById("app").innerHTML = entry[1](route.params);
    window.scrollTo(0, 0);
  }
  function go(path) { location.hash = "#/" + path; }

  /* ---------- aksi klik ---------- */
  document.addEventListener("click", function (e) {
    var el = e.target.closest("[data-action]");
    if (!el) return;
    var action = el.getAttribute("data-action"), id = el.getAttribute("data-id");
    if (action === "toggle-pw") {
      var input = document.getElementById(el.getAttribute("data-target"));
      if (input) { input.type = input.type === "password" ? "text" : "password"; input.focus(); }
    } else if (action === "admin-lupa") {
      toast("Hubungi pemilik toko untuk mengatur ulang password admin.");
    } else if (action === "go-category") {
      catalog.games = [el.getAttribute("data-game")];
      catalog.availableOnly = false; catalog.q = "";
      go("katalog");
    } else if (action === "apply-filter") {
      refreshCatalog(); toast("Filter diterapkan.", "success");
    } else if (action === "rent-now") {
      state.checkout.accountId = id; state.checkout.proofName = ""; save(); go("checkout");
    } else if (action === "checkout-continue") {
      var a = checkoutAccount(), c = state.checkout;
      var order = state.orders.filter(function (o) { return o.id === c.orderId; })[0];
      if (!order || order.status !== "Menunggu") {
        c.orderId = "PM-" + (state.orderSeq++);
        order = { id: c.orderId, customer: state.profile.name, game: a.game, rank: a.rank,
          total: checkoutTotal(), status: "Menunggu", date: fmtDateShort(c.date), method: c.method };
        state.orders.unshift(order);
        state.myOrders.unshift({ id: c.orderId, game: a.game, rank: a.rank,
          date: fmtDateShort(c.date), total: checkoutTotal(), status: "Menunggu" });
      } else {
        order.game = a.game; order.rank = a.rank; order.total = checkoutTotal(); order.date = fmtDateShort(c.date);
        var mine = state.myOrders.filter(function (o) { return o.id === c.orderId; })[0];
        if (mine) { mine.game = a.game; mine.rank = a.rank; mine.total = checkoutTotal(); mine.date = fmtDateShort(c.date); }
      }
      save(); go(c.method === "QRIS" ? "pembayaran-qris" : "pembayaran");
    } else if (action === "pay-method") {
      var method = el.getAttribute("data-method");
      state.checkout.method = method; save();
      go(method === "QRIS" ? "pembayaran-qris" : "pembayaran");
    } else if (action === "submit-proof") {
      if (!state.checkout.proofName) {
        toast("Pilih file bukti pembayaran dulu ya.", "error");
        var zone = document.getElementById("upload-zone");
        if (zone) { zone.classList.add("drag"); setTimeout(function () { zone.classList.remove("drag"); }, 1600); }
        return;
      }
      var ord = state.orders.filter(function (o) { return o.id === state.checkout.orderId; })[0];
      if (ord) ord.method = state.checkout.method;
      save(); toast("Bukti pembayaran terkirim. Menunggu verifikasi admin.", "success");
      go("menunggu-verifikasi");
    } else if (action === "order-tab") {
      orderTab = el.getAttribute("data-tab");
      document.querySelectorAll(".tabs button").forEach(function (b) {
        b.classList.toggle("active", b.getAttribute("data-tab") === orderTab);
      });
      document.getElementById("order-rows").innerHTML = orderRowsHtml();
    } else if (action === "copy-text") {
      var text = el.getAttribute("data-copy");
      if (navigator.clipboard) navigator.clipboard.writeText(text).catch(function () {});
      toast("Berhasil disalin.", "success");
    } else if (action === "profile-menu") {
      document.querySelectorAll(".profile-menu button").forEach(function (b) { b.classList.remove("active"); });
      el.classList.add("active");
      var target = document.getElementById(el.getAttribute("data-target"));
      if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
      if (el.getAttribute("data-target") === "keamanan") showChangePassword();
    } else if (action === "show-change-password") {
      showChangePassword();
    } else if (action === "logout") {
      toast("Kamu sudah keluar. Sampai jumpa lagi!"); go("masuk");
    } else if (action === "open-sidebar") {
      document.getElementById("admin-sidebar").classList.add("open");
      document.querySelector(".sidebar-overlay").classList.add("show");
    } else if (action === "close-sidebar") {
      var sb = document.getElementById("admin-sidebar");
      if (sb) sb.classList.remove("open");
      var ov = document.querySelector(".sidebar-overlay");
      if (ov) ov.classList.remove("show");
    } else if (action === "close-modal") {
      if (e.target === el || el.tagName === "BUTTON") closeModal();
    } else if (action === "confirm-modal") {
      var cb = modalCallback; closeModal(); if (cb) cb();
    } else if (action === "delete-account") {
      var acc = accountById(id);
      confirmModal("Hapus akun?", "Akun " + acc.game + " · " + acc.rank + " (#" + acc.id + ") akan dihapus dari katalog.", "Ya, hapus", function () {
        state.accounts = state.accounts.filter(function (x) { return x.id !== id; });
        if (state.checkout.accountId === id && state.accounts.length) state.checkout.accountId = state.accounts[0].id;
        save(); render(); toast("Akun berhasil dihapus.", "success");
      });
    } else if (action === "approve-payment" || action === "reject-payment") {
      var approve = action === "approve-payment";
      state.orders.forEach(function (o) { if (o.id === id) o.status = approve ? "Aktif" : "Ditolak"; });
      state.myOrders.forEach(function (o) { if (o.id === id) o.status = approve ? "Aktif" : "Ditolak"; });
      if (approve && !state.returns.some(function (r) { return r.id === id; })) {
        var oo = state.orders.filter(function (o) { return o.id === id; })[0];
        state.returns.unshift({ id: id, game: oo.game, customer: oo.customer,
          ends: fmtDateShort(addDays(state.checkout.date, state.checkout.duration)).replace(/ \d{4}$/, "") + ", 12.00", status: "Aktif" });
      }
      save();
      toast(approve ? "Pembayaran disetujui. Sewa pelanggan aktif." : "Pembayaran ditolak.", approve ? "success" : "error");
      go(approve && id === "PM-24061" ? "detail-sewa-disetujui" : "admin/manajemen-pesanan");
    } else if (action === "order-detail") {
      var o2 = state.orders.filter(function (o) { return o.id === id; })[0];
      openModal("<h2>Pesanan #" + esc(o2.id) + "</h2>" +
        '<div class="kv-row"><span class="k">Pelanggan</span><span class="v">' + esc(o2.customer) + "</span></div>" +
        '<div class="kv-row"><span class="k">Akun</span><span class="v">' + esc(o2.game) + " · " + esc(o2.rank) + "</span></div>" +
        '<div class="kv-row"><span class="k">Metode</span><span class="v">' + esc(o2.method) + "</span></div>" +
        '<div class="kv-row"><span class="k">Total</span><span class="v">' + rp(o2.total) + "</span></div>" +
        '<div class="field" style="margin-top:20px"><label for="order-status">Status pesanan</label>' +
        '<select class="input" id="order-status">' +
        ["Menunggu", "Aktif", "Selesai", "Ditolak"].map(function (s) {
          return '<option value="' + s + '"' + (o2.status === s ? " selected" : "") + ">" + s + "</option>";
        }).join("") + "</select></div>" +
        '<div class="modal-actions"><button class="btn outline" data-action="close-modal">Tutup</button>' +
        (o2.status === "Menunggu" ? '<a class="btn outline" href="#/admin/verifikasi-pembayaran" data-action="close-modal">Verifikasi pembayaran</a>' : "") +
        '<button class="btn" data-action="save-order-status" data-id="' + esc(o2.id) + '">Simpan status</button></div>');
    } else if (action === "save-order-status") {
      var newStatus = document.getElementById("order-status").value;
      state.orders.forEach(function (o) { if (o.id === id) o.status = newStatus; });
      state.myOrders.forEach(function (o) { if (o.id === id) o.status = newStatus; });
      save(); closeModal(); render(); toast("Status pesanan #" + id + " menjadi " + newStatus + ".", "success");
    } else if (action === "customer-history") {
      var cust = state.customers.filter(function (c) { return c.id === id; })[0];
      var hist = state.orders.filter(function (o) { return o.customer === cust.name; });
      var histHtml = hist.length ? hist.map(function (o) {
        return '<div class="kv-row"><span class="k">#' + esc(o.id) + " · " + esc(o.game) + '<br><span class="small">' + esc(o.date) + " · " + esc(o.method) + '</span></span>' +
          '<span class="v">' + rp(o.total) + "<br>" + badge(o.status) + "</span></div>";
      }).join("") : '<p style="margin-top:14px">Belum ada transaksi terbaru yang ditampilkan.</p>';
      openModal("<h2>" + esc(cust.name) + "</h2><p>" + esc(cust.email) + " · " + esc(cust.phone) +
        "<br>Total " + cust.transactions + " pesanan</p>" + histHtml +
        '<div class="modal-actions"><button class="btn" data-action="close-modal">Tutup</button></div>');
    } else if (action === "return-manage") {
      var ret = state.returns.filter(function (r) { return r.id === id; })[0];
      openModal("<h2>Pengembalian #" + esc(ret.id) + "</h2>" +
        '<div class="kv-row"><span class="k">Akun</span><span class="v">' + esc(ret.game) + "</span></div>" +
        '<div class="kv-row"><span class="k">Pelanggan</span><span class="v">' + esc(ret.customer) + "</span></div>" +
        '<div class="kv-row"><span class="k">Berakhir</span><span class="v">' + esc(ret.ends) + "</span></div>" +
        '<div class="field" style="margin-top:20px"><label for="return-status">Status pengembalian</label>' +
        '<select class="input" id="return-status">' +
        ["Aktif", "Selesai"].map(function (s) {
          return '<option value="' + s + '"' + (ret.status === s ? " selected" : "") + ">" + s + "</option>";
        }).join("") + "</select></div>" +
        '<div class="modal-actions"><button class="btn outline" data-action="close-modal">Tutup</button>' +
        '<button class="btn" data-action="save-return-status" data-id="' + esc(ret.id) + '">Simpan</button></div>');
    } else if (action === "save-return-status") {
      var rs = document.getElementById("return-status").value;
      state.returns.forEach(function (r) { if (r.id === id) r.status = rs; });
      if (rs === "Selesai") {
        state.orders.forEach(function (o) { if (o.id === id && o.status === "Aktif") o.status = "Selesai"; });
        state.myOrders.forEach(function (o) { if (o.id === id && o.status === "Aktif") o.status = "Selesai"; });
      }
      save(); closeModal(); render();
      toast(rs === "Selesai" ? "Akun ditandai sudah kembali dan tersedia lagi." : "Status pengembalian diperbarui.", "success");
    } else if (action === "export-report") {
      var rows = [["Tanggal", "ID Pesanan", "Akun", "Metode", "Total"]].concat(
        window.PM_DATA.report.rows.map(function (r) { return [r.date, "#" + r.id, r.game, r.method, r.total]; }));
      var csv = rows.map(function (r) { return r.join(","); }).join("\n");
      var blob = new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8" });
      var link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = "laporan-panji-market.csv";
      link.click();
      URL.revokeObjectURL(link.href);
      toast("Laporan diunduh sebagai file CSV.", "success");
    }
  });
  function showChangePassword() {
    var form = document.getElementById("form-password");
    var btn = document.getElementById("btn-ubah-password");
    if (form) { form.style.display = "block"; }
    if (btn) btn.style.display = "none";
    var first = document.getElementById("pw-lama");
    if (first) first.focus();
  }

  /* ---------- input & filter ---------- */
  document.addEventListener("input", function (e) {
    var id = e.target.id;
    if (id === "catalog-search") { catalog.q = e.target.value; refreshCatalog(); }
    else if (id === "filter-price") { catalog.maxPrice = Number(e.target.value); refreshCatalog(); }
    else if (id === "filter-akun-q") { adminFilter.akunQ = e.target.value; refreshRows("akun-rows", akunRowsHtml); }
    else if (id === "filter-pesanan-q") { adminFilter.pesananQ = e.target.value; refreshRows("pesanan-rows", pesananRowsHtml); }
    else if (id === "filter-pelanggan-q") { adminFilter.pelangganQ = e.target.value; refreshRows("pelanggan-rows", pelangganRowsHtml); }
    else if (id === "filter-kembali-q") { adminFilter.kembaliQ = e.target.value; refreshRows("kembali-rows", kembaliRowsHtml); }
  });
  function refreshRows(elId, fn) {
    var el = document.getElementById(elId);
    if (el) el.innerHTML = fn();
  }
  document.addEventListener("change", function (e) {
    var el = e.target, id = el.id;
    if (el.classList && el.classList.contains("filter-game")) {
      catalog.games = Array.prototype.slice.call(document.querySelectorAll(".filter-game:checked"))
        .map(function (c) { return c.value; });
      document.getElementById("filter-all-games").checked = !catalog.games.length;
      refreshCatalog();
    } else if (id === "filter-all-games") {
      if (el.checked) {
        catalog.games = [];
        document.querySelectorAll(".filter-game").forEach(function (c) { c.checked = false; });
      }
      refreshCatalog();
    } else if (id === "filter-available") { catalog.availableOnly = el.checked; refreshCatalog(); }
    else if (id === "catalog-sort") { catalog.sort = el.value; refreshCatalog(); }
    else if (id === "chip-game") { catalog.games = el.value ? [el.value] : []; refreshCatalog(); }
    else if (id === "chip-price") { catalog.maxPrice = Number(el.value); refreshCatalog(); }
    else if (id === "duration" || id === "start-date") {
      if (id === "duration") state.checkout.duration = Number(el.value);
      if (id === "start-date" && el.value) state.checkout.date = el.value;
      save();
      var c = state.checkout;
      document.getElementById("end-note").textContent =
        "Masa sewa berakhir pada " + fmtDateLong(addDays(c.date, c.duration)) + ", 12.00 WIB.";
      document.getElementById("sum-label").textContent = "Harga sewa × " + c.duration + " hari";
      document.getElementById("sum-price").textContent = rp(checkoutTotal());
      document.getElementById("sum-total").textContent = rp(checkoutTotal());
    } else if (id === "proof-file") {
      handleProofFile(el.files && el.files[0]);
    } else if (id === "akun-foto") {
      var label = document.getElementById("akun-foto-label");
      if (label && el.files && el.files[0]) { label.textContent = el.files[0].name; label.style.color = "var(--ink)"; }
    } else if (id === "filter-akun-game") { adminFilter.akunGame = el.value; refreshRows("akun-rows", akunRowsHtml); }
    else if (id === "filter-akun-status") { adminFilter.akunStatus = el.value; refreshRows("akun-rows", akunRowsHtml); }
    else if (id === "filter-pesanan-status") { adminFilter.pesananStatus = el.value; refreshRows("pesanan-rows", pesananRowsHtml); }
    else if (id === "filter-kembali-status") { adminFilter.kembaliStatus = el.value; refreshRows("kembali-rows", kembaliRowsHtml); }
  });
  document.addEventListener("click", function (e) {
    if (e.target.id === "chip-available") {
      catalog.availableOnly = !catalog.availableOnly;
      e.target.classList.toggle("on", catalog.availableOnly);
      refreshCatalog();
    }
  });
  function handleProofFile(file) {
    if (!file) return;
    if (!/^image\/(jpeg|png)$/.test(file.type)) { toast("File harus berformat JPG atau PNG.", "error"); return; }
    if (file.size > 5 * 1024 * 1024) { toast("Ukuran file maksimal 5 MB.", "error"); return; }
    state.checkout.proofName = file.name; save();
    var preview = document.getElementById("proof-preview");
    var url = URL.createObjectURL(file);
    preview.innerHTML = '<img src="' + url + '" alt="Pratinjau bukti pembayaran">' +
      '<span><span class="fname">' + esc(file.name) + '</span><br><span class="fsize">' +
      (file.size / 1024).toFixed(0) + " KB · siap dikirim</span></span>" +
      '<button type="button" class="text-btn danger" style="margin-left:auto" data-action="remove-proof">Hapus</button>';
    preview.classList.add("show");
    toast("Bukti pembayaran dipilih: " + file.name, "success");
  }
  document.addEventListener("click", function (e) {
    var el = e.target.closest("[data-action='remove-proof']");
    if (!el) return;
    state.checkout.proofName = ""; save();
    var preview = document.getElementById("proof-preview");
    preview.classList.remove("show"); preview.innerHTML = "";
    var input = document.getElementById("proof-file");
    if (input) input.value = "";
  });
  document.addEventListener("dragover", function (e) {
    var zone = e.target.closest && e.target.closest("#upload-zone");
    if (zone) { e.preventDefault(); zone.classList.add("drag"); }
  });
  document.addEventListener("dragleave", function (e) {
    var zone = e.target.closest && e.target.closest("#upload-zone");
    if (zone) zone.classList.remove("drag");
  });
  document.addEventListener("drop", function (e) {
    var zone = e.target.closest && e.target.closest("#upload-zone");
    if (zone) { e.preventDefault(); zone.classList.remove("drag"); handleProofFile(e.dataTransfer.files[0]); }
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closeModal();
  });

  /* ---------- form ---------- */
  function val(id) { var el = document.getElementById(id); return el ? el.value.trim() : ""; }
  document.addEventListener("submit", function (e) {
    var form = e.target;
    if (!form.id) return;
    e.preventDefault();
    if (form.id === "form-search-home") {
      catalog.q = val("search-home");
      if (catalog.q) catalog.availableOnly = false;
      catalog.games = [];
      go("katalog");
    } else if (form.id === "form-masuk") {
      var ok = setError("email", validEmail(val("email")) ? "" : "Masukkan alamat email yang valid.");
      ok = setError("password", val("password") ? "" : "Password wajib diisi.") && ok;
      if (!ok) return;
      toast("Selamat datang kembali!", "success"); go("beranda");
    } else if (form.id === "form-daftar") {
      var ok2 = setError("nama", val("nama") ? "" : "Nama lengkap wajib diisi.");
      ok2 = setError("email", validEmail(val("email")) ? "" : "Masukkan alamat email yang valid.") && ok2;
      ok2 = setError("hp", val("hp").replace(/\D/g, "").length >= 9 ? "" : "Masukkan nomor HP yang valid.") && ok2;
      ok2 = setError("password", val("password").length >= 8 ? "" : "Password minimal 8 karakter.") && ok2;
      ok2 = setError("konfirmasi", val("konfirmasi") === val("password") && val("konfirmasi") ? "" : "Konfirmasi password tidak sama.") && ok2;
      if (!ok2) return;
      state.profile = { name: val("nama"), email: val("email"), phone: val("hp") };
      save(); toast("Akun berhasil dibuat. Selamat datang di PANJI MARKET!", "success"); go("beranda");
    } else if (form.id === "form-lupa") {
      if (!setError("email", validEmail(val("email")) ? "" : "Masukkan alamat email yang valid.")) return;
      toast("Petunjuk mengatur ulang password sudah dikirim ke " + val("email") + ".", "success");
      go("masuk");
    } else if (form.id === "form-admin-masuk") {
      var ok3 = setError("email", validEmail(val("email")) ? "" : "Masukkan email admin yang valid.");
      ok3 = setError("password", val("password") ? "" : "Password wajib diisi.") && ok3;
      if (!ok3) return;
      toast("Selamat datang, Admin Panji!", "success"); go("admin/dashboard");
    } else if (form.id === "form-profil") {
      var ok4 = setError("profil-nama", val("profil-nama") ? "" : "Nama lengkap wajib diisi.");
      ok4 = setError("profil-email", validEmail(val("profil-email")) ? "" : "Masukkan alamat email yang valid.") && ok4;
      ok4 = setError("profil-hp", val("profil-hp").replace(/\D/g, "").length >= 9 ? "" : "Masukkan nomor HP yang valid.") && ok4;
      if (!ok4) return;
      state.profile = { name: val("profil-nama"), email: val("profil-email"), phone: val("profil-hp") };
      save(); toast("Profil berhasil diperbarui.", "success");
    } else if (form.id === "form-password") {
      var ok5 = setError("pw-lama", val("pw-lama") ? "" : "Masukkan password saat ini.");
      ok5 = setError("pw-baru", val("pw-baru").length >= 8 ? "" : "Password baru minimal 8 karakter.") && ok5;
      ok5 = setError("pw-konfirmasi", val("pw-konfirmasi") === val("pw-baru") && val("pw-konfirmasi") ? "" : "Konfirmasi password tidak sama.") && ok5;
      if (!ok5) return;
      form.reset(); form.style.display = "none";
      document.getElementById("btn-ubah-password").style.display = "";
      toast("Password berhasil diubah.", "success");
    } else if (form.id === "form-akun") {
      var price = Number(val("akun-harga").replace(/\D/g, ""));
      var ok6 = setError("akun-game", val("akun-game") ? "" : "Pilih nama game.");
      ok6 = setError("akun-rank", val("akun-rank") ? "" : "Nama akun / rank wajib diisi.") && ok6;
      ok6 = setError("akun-harga", price > 0 ? "" : "Masukkan harga per hari yang valid.") && ok6;
      if (!ok6) return;
      var editingId = form.getAttribute("data-editing");
      var items = val("akun-item") ? val("akun-item").split(",").map(function (s) { return s.trim(); }).filter(Boolean) : [];
      var itemPairs = items.map(function (item, i) {
        var label = /hero|agent|karakter/i.test(item) ? "Koleksi" : /skin|outfit|senjata/i.test(item) ? "Item & skin" : "Detail " + (i + 1);
        return [label, item];
      });
      var data = {
        game: val("akun-game"), rank: val("akun-rank"), level: val("akun-level") || "-",
        price: price, status: val("akun-status"),
        about: val("akun-deskripsi") || "Akun siap main dengan koleksi pilihan. Cocok untuk push rank bersama teman.",
        items: itemPairs,
        specLine: "Level " + (val("akun-level") || "-") + (items.length ? " • " + items.join(" • ") : "")
      };
      if (editingId) {
        state.accounts.forEach(function (a) { if (a.id === editingId) Object.assign(a, data); });
        toast("Akun berhasil diperbarui.", "success");
      } else {
        var prefix = { "Mobile Legends": "ML", "Valorant": "VL", "Genshin Impact": "GI", "PUBG Mobile": "PM" }[data.game] || "PM";
        var newId;
        do { newId = prefix + "-" + Math.floor(1000 + Math.random() * 9000); }
        while (state.accounts.some(function (a) { return a.id === newId; }));
        data.id = newId;
        state.accounts.push(data);
        toast("Akun baru berhasil ditambahkan ke katalog.", "success");
      }
      save(); go("admin/manajemen-akun");
    }
  });

  window.addEventListener("hashchange", render);
  if (!location.hash) location.hash = "#/masuk";
  render();
})();
