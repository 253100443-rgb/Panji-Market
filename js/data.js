/* PANJI MARKET — data contoh persis dari desain Figma.
   Front-end saja: data ini hanya contoh tampilan, bukan data sungguhan. */
window.PM_DATA = {
  games: [
    { name: "Mobile Legends", short: "ML", cover: "#2a1a5e", image: "assets/game-mobile-legends.svg" },
    { name: "Valorant", short: "VAL", cover: "#3a1626", image: "assets/game-valorant.svg" },
    { name: "Genshin Impact", short: "GI", cover: "#123332", image: "assets/game-genshin-impact.svg" },
    { name: "PUBG Mobile", short: "PUBG", cover: "#33270f", image: "assets/game-pubg-mobile.svg" }
  ],

  accounts: [
    {
      id: "ML-2048", game: "Mobile Legends", rank: "Mythic 45", price: 35000,
      status: "Tersedia", level: "72",
      items: [["Hero", "118 hero"], ["Skin", "86 skin"]],
      specLine: "Level 72 • 118 hero • 86 skin",
      about: "Akun siap main dengan koleksi hero dan skin pilihan. Cocok untuk push rank bersama teman."
    },
    {
      id: "VL-1085", game: "Valorant", rank: "Diamond 2", price: 45000,
      status: "Tersedia", level: "86",
      items: [["Agent", "Semua agent"], ["Skin", "24 skin"]],
      specLine: "Level 86 • Semua agent • 24 skin",
      about: "Akun siap main dengan koleksi agent lengkap dan skin pilihan. Cocok untuk push rank bersama teman."
    },
    {
      id: "GI-3072", game: "Genshin Impact", rank: "AR 60", price: 40000,
      status: "Tersedia", level: "60",
      items: [["Karakter", "42 karakter"], ["Senjata", "18 senjata bintang 5"]],
      specLine: "AR 60 • 42 karakter • 18 senjata bintang 5",
      about: "Akun siap main dengan koleksi karakter dan senjata pilihan. Cocok untuk eksplorasi dan spiral abyss."
    },
    {
      id: "PM-4310", game: "PUBG Mobile", rank: "Ace Master", price: 30000,
      status: "Tersedia", level: "64",
      items: [["Skin senjata", "36 skin"], ["Outfit", "52 outfit"]],
      specLine: "Level 64 • 36 skin senjata • 52 outfit",
      about: "Akun siap main dengan koleksi skin senjata dan outfit pilihan. Cocok untuk push tier bersama teman."
    }
  ],

  /* Pesanan versi admin (Manajemen pesanan / Laporan) */
  orders: [
    { id: "PM-24061", customer: "Andi Pratama", game: "Mobile Legends", rank: "Mythic 45", total: 35000, status: "Menunggu", date: "24 Jun 2025", method: "DANA" },
    { id: "PM-23987", customer: "Dina Putri", game: "Valorant", rank: "Diamond 2", total: 45000, status: "Aktif", date: "18 Jun 2025", method: "QRIS" },
    { id: "PM-23814", customer: "Rizky Maulana", game: "Genshin Impact", rank: "AR 60", total: 40000, status: "Selesai", date: "12 Jun 2025", method: "DANA" },
    { id: "PM-23766", customer: "Nadia Amara", game: "PUBG Mobile", rank: "Ace Master", total: 30000, status: "Selesai", date: "10 Jun 2025", method: "QRIS" }
  ],

  /* Pesanan saya (versi pelanggan, persis desain) */
  myOrders: [
    { id: "PM-24061", game: "Mobile Legends", rank: "Mythic 45", date: "24 Jun 2025", total: 35000, status: "Menunggu" },
    { id: "PM-23987", game: "Valorant", rank: "Diamond 2", date: "18 Jun 2025", total: 45000, status: "Aktif" },
    { id: "PM-23814", game: "Genshin Impact", rank: "AR 60", date: "12 Jun 2025", total: 40000, status: "Selesai" }
  ],

  customers: [
    { id: "C-1284", name: "Andi Pratama", email: "andi@email.com", phone: "0812 3456 7890", transactions: 8 },
    { id: "C-1283", name: "Dina Putri", email: "dina@email.com", phone: "0821 7654 3210", transactions: 4 },
    { id: "C-1282", name: "Rizky Maulana", email: "rizky@email.com", phone: "0813 1122 3344", transactions: 12 },
    { id: "C-1281", name: "Nadia Amara", email: "nadia@email.com", phone: "0857 7788 9900", transactions: 3 }
  ],

  returns: [
    { id: "PM-23987", game: "Valorant", customer: "Dina Putri", ends: "19 Jun, 12.00", status: "Aktif" },
    { id: "PM-23901", game: "Mobile Legends", customer: "Andi Pratama", ends: "20 Jun, 14.00", status: "Aktif" },
    { id: "PM-23814", game: "Genshin Impact", customer: "Rizky Maulana", ends: "12 Jun, 15.00", status: "Selesai" },
    { id: "PM-23766", game: "PUBG Mobile", customer: "Nadia Amara", ends: "10 Jun, 20.00", status: "Selesai" }
  ],

  profile: { name: "Andi Pratama", email: "andi@email.com", phone: "0812 3456 7890" },

  dashboard: {
    stats: [
      { label: "Total akun", value: "128", note: "+8 bulan ini" },
      { label: "Pelanggan", value: "1.284", note: "+12% bulan ini" },
      { label: "Pesanan aktif", value: "24", note: "6 perlu diverifikasi" },
      { label: "Pendapatan", value: "Rp 12,8 jt", note: "+18% bulan ini" }
    ],
    /* Tinggi batang persis outline Figma */
    chart: [
      { day: "Sen", height: 90 }, { day: "Sel", height: 132 },
      { day: "Rab", height: 112 }, { day: "Kam", height: 168 },
      { day: "Jum", height: 145 }, { day: "Sab", height: 205 },
      { day: "Min", height: 235 }
    ]
  },

  report: {
    stats: [
      { label: "Pendapatan", value: "Rp 12.800.000" },
      { label: "Transaksi", value: "342" },
      { label: "Rata-rata transaksi", value: "Rp 37.426" }
    ],
    period: "1 Juni 2025 — 30 Juni 2025",
    rows: [
      { date: "24 Jun 2025", id: "PM-24061", game: "Mobile Legends", method: "DANA", total: 35000 },
      { date: "18 Jun 2025", id: "PM-23987", game: "Valorant", method: "QRIS", total: 45000 },
      { date: "12 Jun 2025", id: "PM-23814", game: "Genshin Impact", method: "DANA", total: 40000 }
    ]
  }
};
