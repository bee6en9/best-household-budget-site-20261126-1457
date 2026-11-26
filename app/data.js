/* Dompet Keluarga — seed data: realistic Indonesian household figures, November 2026.
   All amounts in Rupiah. Loaded before app.js; app.js reads window.BUDGET_SEED. */
window.BUDGET_SEED = {
  household: "Keluarga Santoso",
  month: "2026-11",
  savingsGoal: 2000000,
  categories: [
    { id: "belanja",    name: "Belanja Harian",  budget: 2400000, color: "#16a34a" },
    { id: "makan",      name: "Makan & Jajan",   budget: 1500000, color: "#d97706" },
    { id: "transport",  name: "Transportasi",    budget: 900000,  color: "#2563eb" },
    { id: "listrik",    name: "Listrik & Air",   budget: 850000,  color: "#7c3aed" },
    { id: "sekolah",    name: "Sekolah Anak",    budget: 1800000, color: "#db2777" },
    { id: "kesehatan",  name: "Kesehatan",       budget: 600000,  color: "#0891b2" },
    { id: "hiburan",    name: "Hiburan",         budget: 700000,  color: "#65a30d" },
    { id: "tabungan",   name: "Tabungan",        budget: 2000000, color: "#0f766e" },
    { id: "lainnya",    name: "Lainnya",         budget: 500000,  color: "#78716c" }
  ],
  transactions: [
    { id: "t01", date: "2026-11-01", desc: "Gaji bulanan — PT Nusantara Jaya", category: "gaji", type: "income", amount: 12500000 },
    { id: "t02", date: "2026-11-01", desc: "SPP sekolah Dina (SD kelas 4)", category: "sekolah", type: "expense", amount: 850000 },
    { id: "t03", date: "2026-11-02", desc: "Belanja mingguan di Pasar Minggu", category: "belanja", type: "expense", amount: 425000 },
    { id: "t04", date: "2026-11-02", desc: "Bensin motor — Pertamina", category: "transport", type: "expense", amount: 120000 },
    { id: "t05", date: "2026-11-03", desc: "Makan siang keluarga di warteg", category: "makan", type: "expense", amount: 86000 },
    { id: "t06", date: "2026-11-04", desc: "Token listrik PLN 500 kWh", category: "listrik", type: "expense", amount: 512000 },
    { id: "t07", date: "2026-11-05", desc: "Les privat matematika Dina", category: "sekolah", type: "expense", amount: 400000 },
    { id: "t08", date: "2026-11-06", desc: "Belanja sayur & lauk di tukang sayur", category: "belanja", type: "expense", amount: 178000 },
    { id: "t09", date: "2026-11-07", desc: "Freelance desain — logo warung kopi", category: "gaji", type: "income", amount: 1750000 },
    { id: "t10", date: "2026-11-07", desc: "Nonton bioskop keluarga (4 tiket)", category: "hiburan", type: "expense", amount: 240000 },
    { id: "t11", date: "2026-11-08", desc: "Iuran RT & kebersihan November", category: "lainnya", type: "expense", amount: 75000 },
    { id: "t12", date: "2026-11-09", desc: "Belanja mingguan di Pasar Minggu", category: "belanja", type: "expense", amount: 398000 },
    { id: "t13", date: "2026-11-10", desc: "Tagihan air PDAM", category: "listrik", type: "expense", amount: 186000 },
    { id: "t14", date: "2026-11-11", desc: "Ojek online — antar Dina ke sekolah", category: "transport", type: "expense", amount: 96000 },
    { id: "t15", date: "2026-11-12", desc: "Buku & alat tulis Dina", category: "sekolah", type: "expense", amount: 215000 },
    { id: "t16", date: "2026-11-13", desc: "Makan malam — ayam geprek langganan", category: "makan", type: "expense", amount: 132000 },
    { id: "t17", date: "2026-11-14", desc: "Setor tabungan dana darurat", category: "tabungan", type: "expense", amount: 1500000 },
    { id: "t18", date: "2026-11-15", desc: "Belanja bulanan — beras, minyak, sabun", category: "belanja", type: "expense", amount: 685000 },
    { id: "t19", date: "2026-11-16", desc: "Periksa gigi Dina di puskesmas", category: "kesehatan", type: "expense", amount: 150000 },
    { id: "t20", date: "2026-11-17", desc: "Bensin motor — Pertamina", category: "transport", type: "expense", amount: 110000 },
    { id: "t21", date: "2026-11-18", desc: "Langganan streaming keluarga", category: "hiburan", type: "expense", amount: 149000 },
    { id: "t22", date: "2026-11-19", desc: "Jajan sore — bakso & es teh", category: "makan", type: "expense", amount: 64000 },
    { id: "t23", date: "2026-11-20", desc: "Belanja mingguan di Pasar Minggu", category: "belanja", type: "expense", amount: 441000 },
    { id: "t24", date: "2026-11-21", desc: "Servis motor — ganti oli", category: "transport", type: "expense", amount: 185000 },
    { id: "t25", date: "2026-11-22", desc: "Vitamin & obat flu", category: "kesehatan", type: "expense", amount: 98000 },
    { id: "t26", date: "2026-11-23", desc: "Uang saku Dina seminggu", category: "sekolah", type: "expense", amount: 100000 },
    { id: "t27", date: "2026-11-24", desc: "Makan siang — nasi padang", category: "makan", type: "expense", amount: 78000 },
    { id: "t28", date: "2026-11-25", desc: "Belanja sayur & buah", category: "belanja", type: "expense", amount: 162000 },
    { id: "t29", date: "2026-11-26", desc: "Pulsa & paket data keluarga", category: "lainnya", type: "expense", amount: 210000 },
    { id: "t30", date: "2026-11-26", desc: "Kopi & camilan — warung depan", category: "makan", type: "expense", amount: 45000 }
  ],
  monthlyHistory: [
    { month: "Jul 2026", income: 12500000, expense: 9380000 },
    { month: "Agu 2026", income: 12500000, expense: 10120000 },
    { month: "Sep 2026", income: 14250000, expense: 9750000 },
    { month: "Okt 2026", income: 12500000, expense: 10480000 },
    { month: "Nov 2026", income: 14250000, expense: 7890000 }
  ],
  upcomingBills: [
    { name: "Internet rumah (IndiHome)", due: "28 Nov", amount: 350000 },
    { name: "BPJS Kesehatan keluarga", due: "30 Nov", amount: 280000 },
    { name: "Cicilan motor — Desember", due: "5 Des", amount: 950000 }
  ]
};
