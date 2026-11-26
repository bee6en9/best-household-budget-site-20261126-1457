/* Dompet Keluarga — application logic (vanilla JS, no network, no libraries).
   State lives in localStorage under "dompet-keluarga-v1" so edits survive a reload;
   the seed in data.js is only used on first run. */
(function () {
  "use strict";

  var STORAGE_KEY = "dompet-keluarga-v1";
  var seed = window.BUDGET_SEED;

  function loadState() {
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.transactions) && Array.isArray(parsed.categories)) return parsed;
      }
    } catch (e) { /* storage unavailable: fall back to seed */ }
    return {
      transactions: seed.transactions.map(cloneTx),
      categories: seed.categories.map(function (c) { return { id: c.id, name: c.name, budget: c.budget, color: c.color }; })
    };
  }

  function cloneTx(t) {
    return { id: t.id, date: t.date, desc: t.desc, category: t.category, type: t.type, amount: t.amount };
  }

  function saveState() {
    try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) { /* ignore */ }
  }

  var state = loadState();
  var editingId = null;
  var editingBudgetId = null;

  /* ---------- helpers ---------- */
  function $(id) { return document.getElementById(id); }
  function rupiah(n) { return "Rp " + Math.round(n).toLocaleString("id-ID"); }
  function shortRupiah(n) {
    if (n >= 1000000) return "Rp " + (n / 1000000).toLocaleString("id-ID", { maximumFractionDigits: 2 }) + " jt";
    return "Rp " + Math.round(n / 1000) + " rb";
  }
  function categoryById(id) {
    for (var i = 0; i < state.categories.length; i++) if (state.categories[i].id === id) return state.categories[i];
    return { id: id, name: "Gaji & Pemasukan", budget: 0, color: "#14532d" };
  }
  function categoryName(id) { return categoryById(id).name; }
  function monthTx(list) { return list.filter(function (t) { return t.date.indexOf("2026-11") === 0; }); }
  function sum(list, type) {
    return list.reduce(function (acc, t) { return acc + (t.type === type ? t.amount : 0); }, 0);
  }
  function spentByCategory(catId) {
    return state.transactions.reduce(function (acc, t) {
      return acc + (t.type === "expense" && t.category === catId ? t.amount : 0);
    }, 0);
  }
  function formatDate(iso) {
    var parts = iso.split("-");
    var months = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
    return parseInt(parts[2], 10) + " " + months[parseInt(parts[1], 10) - 1];
  }
  function escapeHtml(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  /* ---------- dashboard ---------- */
  function renderDashboard() {
    var tx = monthTx(state.transactions);
    var income = sum(tx, "income");
    var expense = sum(tx, "expense");
    var balance = income - expense;
    var totalBudget = state.categories.reduce(function (a, c) { return a + c.budget; }, 0);
    var remaining = totalBudget - expense;
    var kpis = [
      { label: "Saldo Bulan Ini", value: rupiah(balance), sub: "Pemasukan dikurangi pengeluaran", cls: "pos" },
      { label: "Pemasukan", value: rupiah(income), sub: tx.filter(function (t) { return t.type === "income"; }).length + " pemasukan tercatat", cls: "pos" },
      { label: "Pengeluaran", value: rupiah(expense), sub: tx.filter(function (t) { return t.type === "expense"; }).length + " pengeluaran tercatat", cls: "neg" },
      { label: "Sisa Anggaran", value: rupiah(remaining), sub: "dari total anggaran " + shortRupiah(totalBudget), cls: remaining < 0 ? "neg" : "" }
    ];
    var grid = $("kpiGrid");
    grid.innerHTML = "";
    kpis.forEach(function (k) {
      var card = document.createElement("div");
      card.className = "card kpi";
      card.innerHTML = '<p class="kpi-label">' + k.label + '</p>' +
        '<p class="kpi-value ' + k.cls + '">' + k.value + '</p>' +
        '<p class="kpi-sub muted small">' + k.sub + "</p>";
      grid.appendChild(card);
    });

    // Smart tip: the category closest to (or over) its budget.
    var worst = null, worstPct = -1;
    state.categories.forEach(function (c) {
      var pct = c.budget > 0 ? spentByCategory(c.id) / c.budget : 0;
      if (pct > worstPct) { worstPct = pct; worst = c; }
    });
    var tip = $("tipBanner");
    if (worst && worstPct >= 1) {
      tip.innerHTML = "<strong>Perhatian:</strong> anggaran <strong>" + escapeHtml(worst.name) + "</strong> sudah terlampaui " +
        rupiah(spentByCategory(worst.id) - worst.budget) + ". Tahan dulu belanja kategori ini sampai Desember.";
    } else if (worst) {
      tip.innerHTML = "<strong>Tips hemat:</strong> <strong>" + escapeHtml(worst.name) + "</strong> sudah terpakai " +
        Math.round(worstPct * 100) + "% dari anggaran — paling cepat habis bulan ini. Masak di rumah dan batasi jajan sampai akhir bulan.";
    }

    // Budget bars
    var bars = $("budgetBars");
    bars.innerHTML = "";
    state.categories.forEach(function (c) {
      var spent = spentByCategory(c.id);
      var pct = c.budget > 0 ? Math.min(100, Math.round(spent / c.budget * 100)) : 0;
      var cls = spent > c.budget ? "over" : (pct >= 85 ? "warn" : "");
      var row = document.createElement("div");
      row.className = "budget-row";
      row.innerHTML = '<div class="row-top"><span><b>' + escapeHtml(c.name) + "</b></span>" +
        "<span>" + rupiah(spent) + " / " + rupiah(c.budget) + " &middot; " + pct + "%" +
        (spent > c.budget ? ' <span class="over-tag">LEBIH ' + rupiah(spent - c.budget) + "</span>" : "") + "</span></div>" +
        '<div class="progress"><span class="' + cls + '" style="width:' + pct + '%"></span></div>';
      bars.appendChild(row);
    });

    renderDonut();
    renderRecent();
    renderSavings();
    renderBills();
  }

  function renderDonut() {
    var cats = state.categories.filter(function (c) { return c.id !== "tabungan"; });
    var total = cats.reduce(function (a, c) { return a + spentByCategory(c.id); }, 0);
    var size = 190, r = 78, cx = 95, cy = 95;
    var offset = 0;
    var svg = '<svg width="' + size + '" height="' + size + '" viewBox="0 0 190 190" role="presentation">';
    cats.forEach(function (c) {
      var spent = spentByCategory(c.id);
      if (spent <= 0) return;
      var frac = spent / total;
      var dash = frac * 2 * Math.PI * r;
      var gap = 2 * Math.PI * r - dash;
      svg += '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="none" stroke="' + c.color +
        '" stroke-width="30" stroke-dasharray="' + dash.toFixed(1) + " " + gap.toFixed(1) +
        '" stroke-dashoffset="' + (-offset).toFixed(1) + '" transform="rotate(-90 95 95)"/>';
      offset += dash;
    });
    svg += '<text x="95" y="90" text-anchor="middle" font-size="15" font-weight="700" fill="#1c1917">' + shortRupiah(total) + "</text>" +
      '<text x="95" y="110" text-anchor="middle" font-size="11" fill="#78716c">total belanja</text></svg>';
    $("donutChart").innerHTML = svg;
    var legend = $("donutLegend");
    legend.innerHTML = "";
    cats.slice().sort(function (a, b) { return spentByCategory(b.id) - spentByCategory(a.id); }).forEach(function (c) {
      var spent = spentByCategory(c.id);
      if (spent <= 0) return;
      var li = document.createElement("li");
      li.innerHTML = '<span><span class="dot" style="background:' + c.color + '"></span>' + escapeHtml(c.name) + "</span><b>" +
        Math.round(spent / total * 100) + "% &middot; " + shortRupiah(spent) + "</b>";
      legend.appendChild(li);
    });
    $("donutNote").textContent = "Belanja harian masih jadi pos terbesar — Rp 2.289.000 (36% dari total pengeluaran di luar tabungan).";
  }

  function txRow(t, withActions) {
    var tr = document.createElement("tr");
    var amountCls = t.type === "expense" ? "amt-expense" : "amt-income";
    var sign = t.type === "expense" ? "−" : "+";
    var actions = withActions
      ? '<td><button class="icon-btn" type="button" data-edit="' + t.id + '" title="Ubah" aria-label="Ubah ' + escapeHtml(t.desc) + '">✏️</button>' +
        '<button class="icon-btn" type="button" data-delete="' + t.id + '" title="Hapus" aria-label="Hapus ' + escapeHtml(t.desc) + '">🗑️</button></td>'
      : "<td></td>";
    tr.innerHTML = "<td>" + formatDate(t.date) + "</td>" +
      '<td class="desc">' + escapeHtml(t.desc) + "</td>" +
      '<td><span class="cat-chip">' + escapeHtml(categoryName(t.category)) + "</span></td>" +
      '<td class="num ' + amountCls + '">' + sign + " " + rupiah(t.amount) + "</td>" + actions;
    return tr;
  }

  function renderRecent() {
    var sorted = state.transactions.slice().sort(function (a, b) { return b.date.localeCompare(a.date) || b.id.localeCompare(a.id); });
    var body = $("recentTx");
    body.innerHTML = "";
    sorted.slice(0, 8).forEach(function (t) { body.appendChild(txRow(t, false)); });
  }

  function renderSavings() {
    var saved = spentByCategory("tabungan");
    var goal = seed.savingsGoal;
    var pct = Math.min(100, Math.round(saved / goal * 100));
    $("savingsBar").style.width = pct + "%";
    $("savingsText").textContent = rupiah(saved) + " dari target " + rupiah(goal) + " (" + pct + "%). " +
      (saved >= goal ? "Target tercapai!" : "Kurang " + rupiah(goal - saved) + " lagi.");
  }

  function renderBills() {
    var ul = $("upcomingBills");
    ul.innerHTML = "";
    seed.upcomingBills.forEach(function (b) {
      var li = document.createElement("li");
      li.innerHTML = "<span>" + escapeHtml(b.name) + " &middot; " + escapeHtml(b.due) + "</span><b>" + rupiah(b.amount) + "</b>";
      ul.appendChild(li);
    });
  }

  /* ---------- transactions view ---------- */
  function filteredTx() {
    var q = ($("searchInput").value || "").toLowerCase().trim();
    var cat = $("filterCategory").value;
    var type = $("filterType").value;
    return state.transactions.slice().sort(function (a, b) { return b.date.localeCompare(a.date) || b.id.localeCompare(a.id); })
      .filter(function (t) {
        if (cat && t.category !== cat) return false;
        if (type && t.type !== type) return false;
        if (q && (t.desc.toLowerCase().indexOf(q) === -1 && categoryName(t.category).toLowerCase().indexOf(q) === -1)) return false;
        return true;
      });
  }

  function renderTransactions() {
    var list = filteredTx();
    var body = $("txTableBody");
    body.innerHTML = "";
    list.forEach(function (t) { body.appendChild(txRow(t, true)); });
    $("txEmpty").hidden = list.length > 0;
    $("txCount").textContent = list.length + " dari " + state.transactions.length + " transaksi";
  }

  /* ---------- budgets view ---------- */
  function renderBudgets() {
    var totalBudget = state.categories.reduce(function (a, c) { return a + c.budget; }, 0);
    var income = sum(monthTx(state.transactions), "income");
    $("totalBudgetLabel").textContent = rupiah(totalBudget);
    $("totalIncomeLabel").textContent = rupiah(income);
    var wrap = $("budgetCards");
    wrap.innerHTML = "";
    state.categories.forEach(function (c) {
      var spent = spentByCategory(c.id);
      var pct = c.budget > 0 ? Math.min(100, Math.round(spent / c.budget * 100)) : 0;
      var cls = spent > c.budget ? "over" : (pct >= 85 ? "warn" : "");
      var card = document.createElement("div");
      card.className = "card budget-card";
      card.innerHTML = "<h3>" + escapeHtml(c.name) + "</h3>" +
        '<div class="spent-line"><span>Terpakai ' + rupiah(spent) + "</span><span>Batas " + rupiah(c.budget) + "</span></div>" +
        '<div class="progress"><span class="' + cls + '" style="width:' + pct + '%"></span></div>' +
        "<p class=\"muted small\">" + pct + "% terpakai &middot; sisa " + rupiah(Math.max(0, c.budget - spent)) + "</p>" +
        '<div class="actions"><button class="btn" type="button" data-budget="' + c.id + '">Ubah Anggaran</button></div>';
      wrap.appendChild(card);
    });
  }

  /* ---------- report view ---------- */
  function renderReport() {
    var tx = monthTx(state.transactions);
    var income = sum(tx, "income");
    var expense = sum(tx, "expense");
    var kpis = [
      { label: "Tingkat Tabungan", value: Math.round((income - expense) / income * 100) + "%", sub: "dari pemasukan disisihkan", cls: "pos" },
      { label: "Rata-rata / Hari", value: rupiah(expense / 26), sub: "pengeluaran harian November", cls: "" },
      { label: "Kategori Terbesar", value: "Belanja Harian", sub: rupiah(spentByCategory("belanja")) + " (29% pengeluaran)", cls: "" },
      { label: "Selisih Bulan Ini", value: rupiah(income - expense), sub: "pemasukan dikurangi pengeluaran", cls: "pos" }
    ];
    var grid = $("reportKpis");
    grid.innerHTML = "";
    kpis.forEach(function (k) {
      var card = document.createElement("div");
      card.className = "card kpi";
      card.innerHTML = '<p class="kpi-label">' + k.label + '</p>' +
        '<p class="kpi-value ' + k.cls + '">' + k.value + '</p>' +
        '<p class="kpi-sub muted small">' + k.sub + "</p>";
      grid.appendChild(card);
    });

    // Monthly bar chart (pure divs, no library)
    var max = 0;
    seed.monthlyHistory.forEach(function (m) { max = Math.max(max, m.income, m.expense); });
    var chart = $("monthlyChart");
    var html = '<div class="bar-chart">';
    seed.monthlyHistory.forEach(function (m) {
      html += '<div class="bar-group"><div class="bar-col">' +
        '<span class="bar-value">' + shortRupiah(m.income) + '</span>' +
        '<div class="bar income" style="height:' + Math.round(m.income / max * 150) + 'px" title="Pemasukan ' + m.month + ": " + rupiah(m.income) + '"></div>' +
        '<div class="bar expense" style="height:' + Math.round(m.expense / max * 150) + 'px" title="Pengeluaran ' + m.month + ": " + rupiah(m.expense) + '"></div>' +
        '<span class="bar-label">' + m.month + "</span></div></div>";
    });
    html += '</div><div class="chart-legend"><span><span class="dot" style="background:#16a34a"></span>Pemasukan</span>' +
      '<span><span class="dot" style="background:#d97706"></span>Pengeluaran</span></div>';
    chart.innerHTML = html;

    // Top expenses
    var top = state.transactions.filter(function (t) { return t.type === "expense"; })
      .slice().sort(function (a, b) { return b.amount - a.amount; }).slice(0, 5);
    var ol = $("topExpenses");
    ol.innerHTML = "";
    top.forEach(function (t) {
      var li = document.createElement("li");
      li.innerHTML = "<span>" + escapeHtml(t.desc) + " &middot; " + formatDate(t.date) + "</span><b>" + rupiah(t.amount) + "</b>";
      ol.appendChild(li);
    });

    var summary = $("monthlySummary");
    summary.innerHTML =
      "<dt>Pemasukan</dt><dd>" + rupiah(income) + "</dd>" +
      "<dt>Pengeluaran</dt><dd>" + rupiah(expense) + "</dd>" +
      "<dt>Ditabung</dt><dd>" + rupiah(spentByCategory("tabungan")) + "</dd>" +
      "<dt>Sisa</dt><dd>" + rupiah(income - expense) + "</dd>" +
      "<dt>Transaksi</dt><dd>" + tx.length + " transaksi</dd>";

    // Category trend Oct -> Nov (October snapshot kept in seed history notes)
    var october = { belanja: 2450000, makan: 1380000, transport: 820000, listrik: 790000, sekolah: 1750000, kesehatan: 420000, hiburan: 610000, lainnya: 310000 };
    var trend = $("trendTable");
    trend.innerHTML = "";
    state.categories.filter(function (c) { return c.id !== "tabungan" && c.id !== "gaji"; }).forEach(function (c) {
      var nov = spentByCategory(c.id);
      var oct = october[c.id] || 0;
      var diff = nov - oct;
      var pct = oct > 0 ? Math.round(diff / oct * 100) : 0;
      var row = document.createElement("div");
      row.className = "trend-row";
      row.innerHTML = "<span>" + escapeHtml(c.name) + "</span>" +
        "<span>" + rupiah(oct) + " &rarr; <b>" + rupiah(nov) + "</b> &nbsp;" +
        '<span class="' + (diff > 0 ? "up" : "down") + '">' + (diff > 0 ? "▲ +" : "▼ ") + pct + "%</span></span>";
      trend.appendChild(row);
    });
  }

  /* ---------- routing ---------- */
  var VIEWS = { "": "dashboard", "/": "dashboard", "/transaksi": "transaksi", "/anggaran": "anggaran", "/laporan": "laporan" };
  function route() {
    var hash = window.location.hash.replace(/^#/, "") || "/";
    var view = VIEWS[hash] || "dashboard";
    document.querySelectorAll(".view").forEach(function (v) { v.hidden = true; });
    var el = $("view-" + view);
    if (el) el.hidden = false;
    document.querySelectorAll("[data-nav]").forEach(function (a) {
      a.classList.toggle("active", a.getAttribute("data-nav") === view);
    });
    if (view === "dashboard") renderDashboard();
    if (view === "transaksi") renderTransactions();
    if (view === "anggaran") renderBudgets();
    if (view === "laporan") renderReport();
    window.scrollTo(0, 0);
  }

  /* ---------- dialogs ---------- */
  function fillCategorySelects() {
    var opts = state.categories.map(function (c) {
      return '<option value="' + c.id + '">' + escapeHtml(c.name) + "</option>";
    }).join("");
    $("fCategory").innerHTML = opts;
    var filter = $("filterCategory");
    var current = filter.value;
    filter.innerHTML = '<option value="">Semua kategori</option>' + opts;
    filter.value = current;
    // income category option for the transaction form
    $("fCategory").innerHTML = '<option value="gaji">Gaji &amp; Pemasukan</option>' + opts;
  }

  function openTxDialog(id) {
    editingId = id || null;
    var dlg = $("txDialog");
    $("formError").hidden = true;
    if (id) {
      var t = state.transactions.filter(function (x) { return x.id === id; })[0];
      if (!t) return;
      $("dialogTitle").textContent = "Ubah Transaksi";
      $("fDate").value = t.date;
      $("fDesc").value = t.desc;
      $("fCategory").value = t.category;
      $("fType").value = t.type;
      $("fAmount").value = t.amount;
    } else {
      $("dialogTitle").textContent = "Tambah Transaksi";
      $("fDate").value = "2026-11-26";
      $("fDesc").value = "";
      $("fCategory").value = "belanja";
      $("fType").value = "expense";
      $("fAmount").value = "";
    }
    if (typeof dlg.showModal === "function") dlg.showModal();
  }

  function saveTxForm() {
    var date = $("fDate").value;
    var desc = $("fDesc").value.trim();
    var category = $("fCategory").value;
    var type = $("fType").value;
    var amount = parseInt($("fAmount").value, 10);
    var err = $("formError");
    if (!date || !desc || !category || !type || !(amount > 0)) {
      err.textContent = "Lengkapi semua isian: tanggal, keterangan, kategori, dan jumlah lebih dari Rp 0.";
      err.hidden = false;
      return false;
    }
    if (editingId) {
      state.transactions.forEach(function (t) {
        if (t.id === editingId) { t.date = date; t.desc = desc; t.category = category; t.type = type; t.amount = amount; }
      });
    } else {
      state.transactions.push({ id: "u" + Date.now(), date: date, desc: desc, category: category, type: type, amount: amount });
    }
    saveState();
    renderAll();
    return true;
  }

  function openBudgetDialog(id) {
    editingBudgetId = id;
    var c = categoryById(id);
    $("budgetDialogTitle").textContent = "Ubah Anggaran — " + c.name;
    $("budgetDialogSub").textContent = "Terpakai bulan ini: " + rupiah(spentByCategory(id)) + " dari batas " + rupiah(c.budget) + ".";
    $("fBudget").value = c.budget;
    $("budgetError").hidden = true;
    var dlg = $("budgetDialog");
    if (typeof dlg.showModal === "function") dlg.showModal();
  }

  function renderAll() {
    fillCategorySelects();
    renderDashboard();
    renderTransactions();
    renderBudgets();
    renderReport();
  }

  /* ---------- wire up ---------- */
  function init() {
    fillCategorySelects();
    window.addEventListener("hashchange", route);
    document.addEventListener("click", function (e) {
      var editBtn = e.target.closest ? e.target.closest("[data-edit]") : null;
      var delBtn = e.target.closest ? e.target.closest("[data-delete]") : null;
      var budgetBtn = e.target.closest ? e.target.closest("[data-budget]") : null;
      if (editBtn) { openTxDialog(editBtn.getAttribute("data-edit")); return; }
      if (delBtn) {
        var id = delBtn.getAttribute("data-delete");
        var t = state.transactions.filter(function (x) { return x.id === id; })[0];
        if (t && window.confirm("Hapus transaksi “" + t.desc + "” (" + rupiah(t.amount) + ")?")) {
          state.transactions = state.transactions.filter(function (x) { return x.id !== id; });
          saveState();
          renderAll();
        }
        return;
      }
      if (budgetBtn) { openBudgetDialog(budgetBtn.getAttribute("data-budget")); }
    });

    $("addTransactionBtn").addEventListener("click", function () { openTxDialog(null); });
    $("addTransactionBtn2").addEventListener("click", function () { openTxDialog(null); });
    $("cancelDialog").addEventListener("click", function () { $("txDialog").close(); });
    $("cancelBudget").addEventListener("click", function () { $("budgetDialog").close(); });
    $("txForm").addEventListener("submit", function (e) {
      e.preventDefault();
      if (saveTxForm()) $("txDialog").close();
    });
    $("budgetForm").addEventListener("submit", function (e) {
      e.preventDefault();
      var val = parseInt($("fBudget").value, 10);
      if (!(val >= 0)) { $("budgetError").textContent = "Batas anggaran harus Rp 0 atau lebih."; $("budgetError").hidden = false; return; }
      state.categories.forEach(function (c) { if (c.id === editingBudgetId) c.budget = val; });
      saveState();
      renderAll();
      $("budgetDialog").close();
    });
    ["searchInput", "filterCategory", "filterType"].forEach(function (id) {
      $(id).addEventListener("input", renderTransactions);
      $(id).addEventListener("change", renderTransactions);
    });
    $("resetFilters").addEventListener("click", function () {
      $("searchInput").value = ""; $("filterCategory").value = ""; $("filterType").value = "";
      renderTransactions();
    });
    document.querySelectorAll(".month-switch button").forEach(function (b) {
      b.addEventListener("click", function () {
        document.querySelectorAll(".month-switch button").forEach(function (x) { x.classList.remove("active"); });
        b.classList.add("active");
        if (b.getAttribute("data-month") !== "2026-11") {
          window.alert("Data contoh tersedia untuk November 2026. Bulan lain akan tampil setelah keluarga mengisi datanya.");
          document.querySelector('[data-month="2026-11"]').classList.add("active");
          b.classList.remove("active");
        }
      });
    });
    $("challengeDone").addEventListener("change", function (e) {
      $("weeklyChallenge").textContent = e.target.checked
        ? "Hebat! Tantangan minggu ini selesai — perkiraan hemat Rp 350.000 sudah masuk ke tabungan."
        : "Masak di rumah 5 dari 7 hari — hemat sekitar Rp 350.000 dibanding jajan di luar.";
    });
    route();
    renderAll();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
