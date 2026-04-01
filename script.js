// ================= PWA SETUP =================
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker
      .register("sw.js")
      .catch((err) => console.log("SW Reg Failed:", err));
  });
}

// ================= DICTIONARY =================
const dict = {
  id: {
    insightTitle: "Analitik Pintar",
    appSubtitle: "Kelola keuangan harian kamu dengan mudah",
    filterAll: "Semua",
    filterIncome: "Pemasukan",
    filterExpense: "Pengeluaran",
    filterPeriod: "Periode Transaksi",
    searchTitle: "Cari Transaksi",
    phSearch: "Ketik kata kunci...",
    summaryIncome: "Pemasukan",
    summaryExpense: "Pengeluaran",
    summaryBalance: "Total Saldo",
    chartTitle: "📊 Grafik",
    formTitle: "✍️ Tambah Transaksi",
    optIncome: "Pemasukan",
    optExpense: "Pengeluaran",
    phCategory: "Kategori (Ketik atau pilih)",
    phAmount: "Jumlah (Rp)",
    phDesc: "Keterangan singkat",
    btnSave: "Simpan Transaksi",
    tableTitle: "📋 Riwayat Transaksi",
    thDate: "Tanggal",
    thCategory: "Kategori",
    thStatus: "Status",
    thAmount: "Jumlah",
    thDesc: "Keterangan",
    thAction: "Aksi",
    badgeIn: "↓ Masuk",
    badgeOut: "↑ Keluar",
    emptyData: "Belum ada data transaksi ditemukan",
    btnExport: "⬇ Export",
    btnImport: "⬆ Import",
    alertEmptyFile: "File kosong!",
    alertImportSuccess: "Import berhasil!",
    authLoginTitle: "Masuk",
    authLoginSub: "Masuk ke ruang finansial kamu.",
    btnLogin: "Login",
    linkRegister: "Belum punya akun? Daftar di sini",
    authRegTitle: "Daftar Akun Baru",
    authRegSub: "Buat ruang keuangan pribadimu.",
    authNameLabel: "Nama Panggilan",
    authPinLabel: "Buat PIN (Min. 4 Angka)",
    btnRegister: "Buat Akun & Mulai",
    linkLogin: "Sudah punya akun? Masuk",
    btnLogout: "🚪 Keluar",
    toolsTitle: "⚙️ Pengaturan Data Akun",
    btnClearTitle: "🗑️ Hapus Semua Data Transaksiku",
  },
  en: {
    insightTitle: "Smart Insights",
    appSubtitle: "Manage your daily finances easily",
    filterAll: "All",
    filterIncome: "Income",
    filterExpense: "Expense",
    filterPeriod: "Transaction Period",
    searchTitle: "Search Transactions",
    phSearch: "Type keyword...",
    summaryIncome: "Income",
    summaryExpense: "Expense",
    summaryBalance: "Total Balance",
    chartTitle: "📊 Chart",
    formTitle: "✍️ Add Transaction",
    optIncome: "Income",
    optExpense: "Expense",
    phCategory: "Category (Type or select)",
    phAmount: "Amount",
    phDesc: "Brief description",
    btnSave: "Save Transaction",
    tableTitle: "📋 Transaction History",
    thDate: "Date",
    thCategory: "Category",
    thStatus: "Status",
    thAmount: "Amount",
    thDesc: "Description",
    thAction: "Action",
    badgeIn: "↓ In",
    badgeOut: "↑ Out",
    emptyData: "No transaction data found",
    btnExport: "⬇ Export",
    btnImport: "⬆ Import",
    alertEmptyFile: "File is empty!",
    alertImportSuccess: "Import successful!",
    authLoginTitle: "Login",
    authLoginSub: "Enter your financial workspace.",
    btnLogin: "Login",
    linkRegister: "No account yet? Register here",
    authRegTitle: "Create Account",
    authRegSub: "Setup your private workspace.",
    authNameLabel: "Nickname",
    authPinLabel: "Create PIN (Min. 4 Digits)",
    btnRegister: "Create & Start",
    linkLogin: "Already have an account? Login",
    btnLogout: "🚪 Logout",
    toolsTitle: "⚙️ Account Data Settings",
    btnClearTitle: "🗑️ Delete All My Transactions",
  },
};

let currentLang = localStorage.getItem("appLang") || "id";
function t(key) {
  return dict[currentLang][key] || key;
}
function applyTranslations() {
  document
    .querySelectorAll("[data-i18n]")
    .forEach((el) => (el.innerText = t(el.getAttribute("data-i18n"))));
  document
    .querySelectorAll("[data-i18n-ph]")
    .forEach((el) => (el.placeholder = t(el.getAttribute("data-i18n-ph"))));
  updateCategoryList();
}
function toggleLanguage() {
  currentLang = currentLang === "id" ? "en" : "id";
  localStorage.setItem("appLang", currentLang);
  applyTranslations();
  render();
  updateGreeting();
}

// ================= MULTI-USER AUTH LOGIC =================
let dbUsers = JSON.parse(localStorage.getItem("finance_users_db")) || {};
let activeUser = localStorage.getItem("finance_active_user") || null;

function toggleAuth(mode) {
  if (mode === "register") {
    document.getElementById("login-form").style.display = "none";
    document.getElementById("register-form").style.display = "block";
  } else {
    document.getElementById("login-form").style.display = "block";
    document.getElementById("register-form").style.display = "none";
  }
}

function checkAuth() {
  const authScreen = document.getElementById("auth-screen");
  const mainApp = document.getElementById("main-app");

  if (activeUser && dbUsers[activeUser]) {
    authScreen.style.display = "none";
    mainApp.style.display = "block";
    loadUserData();
  } else {
    authScreen.style.display = "flex";
    mainApp.style.display = "none";
  }
}

function registerAccount() {
  const name = document.getElementById("reg-name").value.trim();
  const rawUsername = document.getElementById("reg-username").value.trim();
  const pin = document.getElementById("reg-pin").value;

  if (!name || !rawUsername || !pin) return alert("Semua kolom wajib diisi!");
  if (pin.length < 4) return alert("PIN minimal 4 angka!");

  const username = rawUsername.toLowerCase().replace(/\s/g, "");

  if (dbUsers[username]) {
    return alert(
      "Username ini sudah dipakai oleh orang lain. Pilih username lain!",
    );
  }

  dbUsers[username] = { name: name, pin: pin };
  localStorage.setItem("finance_users_db", JSON.stringify(dbUsers));

  activeUser = username;
  localStorage.setItem("finance_active_user", activeUser);

  document.getElementById("reg-name").value = "";
  document.getElementById("reg-username").value = "";
  document.getElementById("reg-pin").value = "";

  checkAuth();
}

function loginAccount() {
  const rawUsername = document.getElementById("login-username").value.trim();
  const pin = document.getElementById("login-pin").value;
  const username = rawUsername.toLowerCase().replace(/\s/g, "");

  if (!dbUsers[username]) {
    return alert("Username tidak ditemukan!");
  }

  if (dbUsers[username].pin !== pin) {
    document.getElementById("login-pin").value = "";
    return alert("PIN salah!");
  }

  activeUser = username;
  localStorage.setItem("finance_active_user", activeUser);

  document.getElementById("login-username").value = "";
  document.getElementById("login-pin").value = "";

  checkAuth();
}

function logoutAccount() {
  activeUser = null;
  localStorage.removeItem("finance_active_user");
  checkAuth();
}

function updateGreeting() {
  if (activeUser && dbUsers[activeUser]) {
    const name = dbUsers[activeUser].name;
    document.getElementById("app-greeting").innerText =
      (currentLang === "id" ? "Halo, " : "Hello, ") + name;
    document.getElementById("app-account-info").innerText =
      (currentLang === "id" ? "Akun aktif: @" : "Active account: @") +
      activeUser;
  }
}

document.getElementById("login-pin").addEventListener("keypress", function (e) {
  if (e.key === "Enter") loginAccount();
});

// ================= APP STATE (PER-USER DATA) =================
let data = [];
let editIndex = null;
let typeFilter = "all";
let isDark = localStorage.getItem("darkMode") === "true";
let chartInstance = null;
let currentChartView = localStorage.getItem("chartViewPref") || "expense";

const date = document.getElementById("date"),
  type = document.getElementById("type");
const category = document.getElementById("category"),
  amount = document.getElementById("amount");
const desc = document.getElementById("desc"),
  list = document.getElementById("list");
date.valueAsDate = new Date();

function loadUserData() {
  data = JSON.parse(localStorage.getItem("finance_data_" + activeUser)) || [];
  updateGreeting();
  updateCategoryList();
  render();
}

function saveUserData() {
  localStorage.setItem("finance_data_" + activeUser, JSON.stringify(data));
}

function loadDarkMode() {
  document.body.classList.toggle("dark", isDark);
}
function toggleDarkMode() {
  isDark = !isDark;
  localStorage.setItem("darkMode", isDark);
  loadDarkMode();
  render();
}

function setCurrentMonth() {
  document.getElementById("filter-month").value = new Date()
    .toISOString()
    .slice(0, 7);
}

function updateCategoryList() {
  const datalist = document.getElementById("categoryList");
  const defaults =
    currentLang === "en"
      ? ["Food", "Transport", "Bills", "Salary"]
      : ["Makanan", "Transportasi", "Tagihan", "Gaji"];
  const userCats = [...new Set(data.map((d) => d.category).filter((c) => c))];
  const allCats = [...new Set([...defaults, ...userCats])];
  datalist.innerHTML = allCats.map((c) => `<option value="${c}">`).join("");
}

amount.addEventListener("input", function () {
  let val = this.value.replace(/[^0-9]/g, "");
  this.value = val ? new Intl.NumberFormat("id-ID").format(val) : "";
});

function submitData() {
  let valAmount = parseInt(amount.value.replace(/[^0-9]/g, "")) || 0;
  if (!date.value || !valAmount || !desc.value.trim())
    return alert("Lengkapi data!");

  let obj = {
    date: date.value,
    type: type.value,
    category: category.value.trim(),
    amount: valAmount,
    desc: desc.value.trim(),
  };
  if (editIndex === null) data.push(obj);
  else {
    data[editIndex] = obj;
    editIndex = null;
  }

  saveUserData();

  amount.value = "";
  desc.value = "";
  category.value = "";
  date.valueAsDate = new Date();
  updateCategoryList();
  render();
}

function setTypeFilter(t) {
  typeFilter = t;
  document
    .querySelectorAll(".filter-pills button")
    .forEach((b) => b.classList.remove("active"));
  document.getElementById(`filter-${t}`).classList.add("active");
  render();
}

// NEW: Function for Chart Toggle
function setChartView(view) {
  currentChartView = view;
  localStorage.setItem("chartViewPref", view); // Simpan ke memori agar tidak hilang saat refresh
  document.getElementById("btn-chart-expense").classList.toggle("active", view === "expense");
  document.getElementById("btn-chart-income").classList.toggle("active", view === "income");
  render();
}

// ================= SMART INSIGHT LOGIC =================
function generateInsights(selectedMonth) {
  const insightSection = document.getElementById("insight-section");
  const insightText = document.getElementById("insight-text");

  // Jika tidak ada data transaksi sama sekali
  if (data.filter(d => d.type === 'expense').length === 0) {
    insightSection.style.display = "none";
    return;
  }

  insightSection.style.display = "block";

  // Jika filter dalam mode "Semua" (All)
  if (!selectedMonth) {
    const allExpenses = data.filter(d => d.type === 'expense');
    let catTotals = {};
    allExpenses.forEach(d => {
      const c = d.category || (currentLang === 'en' ? 'Others' : 'Lainnya');
      catTotals[c] = (catTotals[c] || 0) + d.amount;
    });

    let topCat = "";
    let maxAmt = 0;
    for (let k in catTotals) {
      if (catTotals[k] > maxAmt) { maxAmt = catTotals[k]; topCat = k; }
    }

    insightText.innerHTML = currentLang === 'id' 
      ? `Sepanjang waktu, pengeluaran terbesarmu selalu habis untuk <span class="insight-highlight">${topCat}</span>. Coba kurangi pengeluaran di sektor ini!`
      : `All time, your biggest spending goes to <span class="insight-highlight">${topCat}</span>. Try to minimize expenses in this sector!`;
    return;
  }

  // Jika sedang memfilter bulan tertentu
  const currentExp = data.filter(d => d.type === 'expense' && d.date.startsWith(selectedMonth));
  let currTotal = 0;
  let catTotals = {};
  
  currentExp.forEach(d => {
    currTotal += d.amount;
    const c = d.category || (currentLang === 'en' ? 'Others' : 'Lainnya');
    catTotals[c] = (catTotals[c] || 0) + d.amount;
  });

  if (currTotal === 0) {
    insightText.innerHTML = currentLang === 'id' 
      ? "Belum ada pengeluaran di bulan ini. Bagus sekali, pertahankan dompetmu! 🎉" 
      : "No expenses this month. Great job keeping your wallet full! 🎉";
    return;
  }

  let topCat = "";
  let maxAmt = 0;
  for (let k in catTotals) {
    if (catTotals[k] > maxAmt) { maxAmt = catTotals[k]; topCat = k; }
  }

  // Hitung pengeluaran bulan SEBELUMNYA
  const [year, month] = selectedMonth.split('-');
  let prevDate = new Date(year, parseInt(month) - 1 - 1, 1);
  let prevMonthStr = prevDate.getFullYear() + "-" + String(prevDate.getMonth() + 1).padStart(2, '0');

  const prevExp = data.filter(d => d.type === 'expense' && d.date.startsWith(prevMonthStr));
  let prevTotal = 0;
  prevExp.forEach(d => prevTotal += d.amount);

  // Buat kesimpulan teksnya
  let text = "";
  if (prevTotal === 0) {
    text = currentLang === 'id'
      ? `Pengeluaran bulan ini mencapai <b>Rp ${currTotal.toLocaleString('id-ID')}</b>. Sejauh ini, kategori <span class="insight-highlight">${topCat}</span> memakan biaya terbesar.`
      : `This month's expenses reached <b>Rp ${currTotal.toLocaleString('id-ID')}</b>. So far, <span class="insight-highlight">${topCat}</span> takes the biggest cut.`;
  } else {
    const diff = currTotal - prevTotal;
    const percent = Math.abs(Math.round((diff / prevTotal) * 100));
    
    if (diff > 0) {
      text = currentLang === 'id'
        ? `Waduh! Pengeluaranmu <span class="insight-bad">naik ${percent}% 📈</span> dibanding bulan lalu. Tersangka utamanya adalah <span class="insight-highlight">${topCat}</span>.`
        : `Oops! Your expenses <span class="insight-bad">went up by ${percent}% 📈</span> compared to last month. The main suspect is <span class="insight-highlight">${topCat}</span>.`;
    } else if (diff < 0) {
      text = currentLang === 'id'
        ? `Hebat! Pengeluaranmu <span class="insight-good">turun ${percent}% 📉</span> dibanding bulan lalu. Tetap hemat! Kategori tertinggi saat ini: <span class="insight-highlight">${topCat}</span>.`
        : `Awesome! Your expenses <span class="insight-good">dropped by ${percent}% 📉</span> compared to last month. Keep saving! Highest category: <span class="insight-highlight">${topCat}</span>.`;
    } else {
      text = currentLang === 'id'
        ? `Pengeluaranmu persis sama dengan bulan lalu. Pengeluaran terbesarmu ada di <span class="insight-highlight">${topCat}</span>.`
        : `Your expenses are exactly the same as last month. The biggest spending is on <span class="insight-highlight">${topCat}</span>.`;
    }
  }

  insightText.innerHTML = text;
}

function render() {
  if (!activeUser) return;

  let month = document.getElementById("filter-month").value;
  let searchKw = document.getElementById("search-input").value.toLowerCase();
  let income = 0,
    expense = 0;
  let dataToRender = [];

  list.innerHTML = "";

  data.forEach((d, i) => {
    if (month && !d.date.startsWith(month)) return;
    if (typeFilter !== "all" && d.type !== typeFilter) return;
    if (
      searchKw &&
      !d.desc.toLowerCase().includes(searchKw) &&
      !(d.category || "").toLowerCase().includes(searchKw)
    )
      return;

    dataToRender.push(d);
    if (d.type === "income") income += d.amount;
    else expense += d.amount;

    list.innerHTML += `
    <tr>
      <td>${new Date(d.date).toLocaleDateString(currentLang === "en" ? "en-GB" : "id-ID", { day: "2-digit", month: "short" })}</td>
      <td><b>${d.category || "-"}</b></td>
      <td><span class="badge ${d.type === "income" ? "badge-income" : "badge-expense"}">${d.type === "income" ? t("badgeIn") : t("badgeOut")}</span></td>
      <td><b>Rp ${d.amount.toLocaleString("id-ID")}</b></td>
      <td style="color:var(--text-muted)">${d.desc}</td>
      <td><span class="action edit" onclick="editData(${i})">✏️</span> <span class="action delete" onclick="deleteData(${i})">🗑️</span></td>
    </tr>`;
  });

  if (!dataToRender.length)
    list.innerHTML = `<tr><td colspan="6" style="text-align:center; padding: 20px;">${t("emptyData")}</td></tr>`;

  document.getElementById("income").innerText = income.toLocaleString("id-ID");
  document.getElementById("expense").innerText =
    expense.toLocaleString("id-ID");
  document.getElementById("balance").innerText = (
    income - expense
  ).toLocaleString("id-ID");

  updateChart(dataToRender);
  generateInsights(month);
}

// UPDATE: Improved Chart Function
function updateChart(filteredData) {
  const targetData = filteredData.filter((d) => d.type === currentChartView);
  const catTotals = {};
  let totalAmount = 0;

  targetData.forEach((d) => {
    const c = d.category || (currentLang === "en" ? "Others" : "Lainnya");
    catTotals[c] = (catTotals[c] || 0) + d.amount;
    totalAmount += d.amount;
  });

  // Update Teks Total di HTML (Bukan di Canvas)
  document.getElementById("chart-total").innerText = "Rp " + totalAmount.toLocaleString("id-ID");
  document.getElementById("chart-label").innerText = currentChartView === 'expense' ? t('summaryExpense') : t('summaryIncome');

  if (chartInstance) chartInstance.destroy();

  const ctx = document.getElementById("expenseChart").getContext("2d");
  const textColor = isDark ? "#94a3b8" : "#64748b";

  // Jika Data Kosong (Empty State)
  if (Object.keys(catTotals).length === 0) {
    chartInstance = new Chart(ctx, {
      type: "doughnut",
      data: {
        labels: [t("emptyData")],
        datasets: [{
            data: [1],
            backgroundColor: [isDark ? "#334155" : "#e2e8f0"],
            borderWidth: 0,
        }],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { tooltip: { enabled: false }, legend: { display: false } },
        cutout: "65%", // Dibuat lebih tebal sedikit karena tengahnya kosong
      },
    });
    return;
  }

  // Palet Warna: Merah/Oranye untuk Pengeluaran, Hijau/Biru untuk Pemasukan
  const colorsExpense = ["#ef4444", "#f97316", "#f59e0b", "#eab308", "#8b5cf6", "#ec4899"];
  const colorsIncome = ["#10b981", "#3b82f6", "#06b6d4", "#4f46e5", "#14b8a6", "#84cc16"];
  const bgColors = currentChartView === "expense" ? colorsExpense : colorsIncome;

  chartInstance = new Chart(ctx, {
    type: "doughnut",
    data: {
      labels: Object.keys(catTotals),
      datasets: [{
          data: Object.values(catTotals),
          backgroundColor: bgColors,
          borderWidth: isDark ? 2 : 2,
          borderColor: isDark ? "#1e293b" : "#ffffff",
          hoverOffset: 6,
          borderRadius: 4,
      }],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: "right",
          labels: { color: textColor, font: { family: "Inter", size: 11 }, usePointStyle: true, padding: 20 },
        },
        tooltip: {
          backgroundColor: isDark ? "#0f172a" : "#ffffff",
          titleColor: isDark ? "#f8fafc" : "#0f172a",
          bodyColor: isDark ? "#cbd5e1" : "#475569",
          borderColor: isDark ? "#334155" : "#e2e8f0",
          borderWidth: 1, padding: 12, boxPadding: 6,
          callbacks: {
            label: function (context) {
              return ` ${context.label}: Rp ${context.raw.toLocaleString("id-ID")}`;
            },
          },
        },
      },
      cutout: "65%", // Dibuat lebih tebal sedikit karena tengahnya kosong
      layout: { padding: 10 },
    }
  });
}

function editData(i) {
  let d = data[i];
  editIndex = i;
  date.value = d.date;
  type.value = d.type;
  category.value = d.category;
  amount.value = d.amount.toLocaleString("id-ID");
  desc.value = d.desc;
  scrollToForm();
}

function deleteData(i) {
  if (!confirm("Hapus?")) return;
  data.splice(i, 1);
  saveUserData();
  render();
}

function deleteAllData() {
  const input = prompt(
    'Ketik "DELETE" huruf besar untuk menghapus semua data KAMU SAJA:',
  );
  if (input !== "DELETE") return;

  localStorage.removeItem("finance_data_" + activeUser);
  data = [];
  render();
  alert("✅ Semua data transaksimu berhasil dihapus.");
}

function scrollToForm() {
  window.scrollTo({
    top: document.getElementById("form-section").offsetTop - 80,
    behavior: "smooth",
  });
}

// ================= EXPORT & IMPORT EXCEL =================
function exportExcel() {
  let ws = XLSX.utils.json_to_sheet(
    data.map((d) => ({
      Tanggal: d.date,
      Tipe:
        d.type === "income"
          ? currentLang === "en"
            ? "Income"
            : "Masuk"
          : currentLang === "en"
            ? "Expense"
            : "Keluar",
      Kategori: d.category,
      Jumlah: d.amount,
      Deskripsi: d.desc,
    })),
  );
  let wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Finance_" + activeUser);
  XLSX.writeFile(wb, `Finance_${activeUser}.xlsx`);
}

function importExcel(event) {
  const file = event.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = function (e) {
    const dataBinary = new Uint8Array(e.target.result);
    const workbook = XLSX.read(dataBinary, { type: "array" });
    const sheetName = workbook.SheetNames[0];
    const sheet = workbook.Sheets[sheetName];
    const jsonData = XLSX.utils.sheet_to_json(sheet, { defval: "" });

    if (!jsonData.length) return alert(t("alertEmptyFile"));

    const importedData = jsonData.map((row) => {
      function excelDateToJSDate(serial) {
        if (typeof serial === "number") {
          const utc_days = Math.floor(serial - 25569);
          return new Date(utc_days * 86400 * 1000).toISOString().split("T")[0];
        }
        return serial;
      }
      const rawDate = row.Tanggal || row.tanggal || row.Date || "";
      const date = excelDateToJSDate(rawDate);
      const typeRaw = (row.Tipe || row.tipe || row.Type || row.type || "")
        .toString()
        .toLowerCase();
      const type =
        typeRaw === "masuk" || typeRaw === "income" || typeRaw === "in"
          ? "income"
          : "expense";
      const category =
        row.Kategori || row.kategori || row.Category || row.category || "";
      const desc =
        row.Deskripsi ||
        row.deskripsi ||
        row.Description ||
        row.description ||
        "";
      let amountRaw = row.Jumlah || row.jumlah || row.Amount || row.amount || 0;
      let amount =
        typeof amountRaw === "number"
          ? amountRaw
          : parseInt(String(amountRaw).replace(/[^0-9]/g, "")) || 0;
      return { date, type, category, amount, desc };
    });

    data = [...data, ...importedData];
    saveUserData();
    render();
    updateCategoryList();
    alert(t("alertImportSuccess"));
  };
  reader.readAsArrayBuffer(file);
  event.target.value = "";
}

// ================= SMART INSIGHT LOGIC =================
function generateInsights(selectedMonth) {
  const insightSection = document.getElementById("insight-section");
  const insightText = document.getElementById("insight-text");

  // Jika tidak ada data transaksi sama sekali
  if (data.filter(d => d.type === 'expense').length === 0) {
    insightSection.style.display = "none";
    return;
  }

  insightSection.style.display = "block";

  // Jika filter dalam mode "Semua" (All)
  if (!selectedMonth) {
    const allExpenses = data.filter(d => d.type === 'expense');
    let catTotals = {};
    allExpenses.forEach(d => {
      const c = d.category || (currentLang === 'en' ? 'Others' : 'Lainnya');
      catTotals[c] = (catTotals[c] || 0) + d.amount;
    });

    let topCat = "";
    let maxAmt = 0;
    for (let k in catTotals) {
      if (catTotals[k] > maxAmt) { maxAmt = catTotals[k]; topCat = k; }
    }

    insightText.innerHTML = currentLang === 'id' 
      ? `Sepanjang waktu, pengeluaran terbesarmu selalu habis untuk <span class="insight-highlight">${topCat}</span>. Coba kurangi pengeluaran di sektor ini!`
      : `All time, your biggest spending goes to <span class="insight-highlight">${topCat}</span>. Try to minimize expenses in this sector!`;
    return;
  }

  // Jika sedang memfilter bulan tertentu
  const currentExp = data.filter(d => d.type === 'expense' && d.date.startsWith(selectedMonth));
  let currTotal = 0;
  let catTotals = {};
  
  currentExp.forEach(d => {
    currTotal += d.amount;
    const c = d.category || (currentLang === 'en' ? 'Others' : 'Lainnya');
    catTotals[c] = (catTotals[c] || 0) + d.amount;
  });

  if (currTotal === 0) {
    insightText.innerHTML = currentLang === 'id' 
      ? "Belum ada pengeluaran di bulan ini. Bagus sekali, pertahankan dompetmu! 🎉" 
      : "No expenses this month. Great job keeping your wallet full! 🎉";
    return;
  }

  let topCat = "";
  let maxAmt = 0;
  for (let k in catTotals) {
    if (catTotals[k] > maxAmt) { maxAmt = catTotals[k]; topCat = k; }
  }

  // Hitung pengeluaran bulan SEBELUMNYA
  const [year, month] = selectedMonth.split('-');
  let prevDate = new Date(year, parseInt(month) - 1 - 1, 1);
  let prevMonthStr = prevDate.getFullYear() + "-" + String(prevDate.getMonth() + 1).padStart(2, '0');

  const prevExp = data.filter(d => d.type === 'expense' && d.date.startsWith(prevMonthStr));
  let prevTotal = 0;
  prevExp.forEach(d => prevTotal += d.amount);

  // Buat kesimpulan teksnya
  let text = "";
  if (prevTotal === 0) {
    text = currentLang === 'id'
      ? `Pengeluaran bulan ini mencapai <b>Rp ${currTotal.toLocaleString('id-ID')}</b>. Sejauh ini, kategori <span class="insight-highlight">${topCat}</span> memakan biaya terbesar.`
      : `This month's expenses reached <b>Rp ${currTotal.toLocaleString('id-ID')}</b>. So far, <span class="insight-highlight">${topCat}</span> takes the biggest cut.`;
  } else {
    const diff = currTotal - prevTotal;
    const percent = Math.abs(Math.round((diff / prevTotal) * 100));
    
    if (diff > 0) {
      text = currentLang === 'id'
        ? `Waduh! Pengeluaranmu <span class="insight-bad">naik ${percent}% 📈</span> dibanding bulan lalu. Tersangka utamanya adalah <span class="insight-highlight">${topCat}</span>.`
        : `Oops! Your expenses <span class="insight-bad">went up by ${percent}% 📈</span> compared to last month. The main suspect is <span class="insight-highlight">${topCat}</span>.`;
    } else if (diff < 0) {
      text = currentLang === 'id'
        ? `Hebat! Pengeluaranmu <span class="insight-good">turun ${percent}% 📉</span> dibanding bulan lalu. Tetap hemat! Kategori tertinggi saat ini: <span class="insight-highlight">${topCat}</span>.`
        : `Awesome! Your expenses <span class="insight-good">dropped by ${percent}% 📉</span> compared to last month. Keep saving! Highest category: <span class="insight-highlight">${topCat}</span>.`;
    } else {
      text = currentLang === 'id'
        ? `Pengeluaranmu persis sama dengan bulan lalu. Pengeluaran terbesarmu ada di <span class="insight-highlight">${topCat}</span>.`
        : `Your expenses are exactly the same as last month. The biggest spending is on <span class="insight-highlight">${topCat}</span>.`;
    }
  }

  insightText.innerHTML = text;
}

// Initialize
loadDarkMode();
applyTranslations();
setCurrentMonth();
setChartView(currentChartView); // Tambahkan baris ini
checkAuth();