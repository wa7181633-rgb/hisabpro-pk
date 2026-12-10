/**
 * HisabPro PK — Seller & App Configuration
 * Co-built by Gemini, ChatGPT & DeepSeek
 */
const SELLER_CONFIG = {
  paymentMethod: "SadaPay",
  accountNumber: "0343-3036561",
  accountTitle: "Farmoz",
  whatsappIntl: "923433036561",
  pricePKR: 10,
  appUrl: "https://wa7181633-rgb.github.io/hisabpro-pk/",
  validCodes: [
    "PK10-HISAB-2026",
    "PK10-PRO-1001",
    "PK10-PRO-1002",
    "PK10-PRO-1003",
    "PK10-PRO-1004",
    "PK10-PRO-1005",
    "PK10-VIP-7860",
    "FARMOZ-10PKR"
  ]
};

const STORAGE_KEY = "hisabpro_pk_v1";

let state = loadState();
let invoiceItems = [];
let isUrdu = false;

const I18N = {
  en: {
    todayBalance: "Net Balance",
    totalUdhaar: "Total Udhaar",
    planStatus: "Plan",
    tabExpense: "Expenses",
    tabProfit: "Profit",
    tabUdhaar: "Udhaar",
    tabInvoice: "Invoice",
    tabCalc: "Smart Calc",
    expenseTitle: "Daily Income & Expense Tracker",
    addEntry: "+ Add Entry",
    recentEntries: "Recent Entries",
    clearAll: "Clear All",
    profitTitle: "Shop Profit & Margin Calculator",
    buyPrice: "Purchase Price (PKR)",
    sellPrice: "Selling Price (PKR)",
    qty: "Quantity",
    extraCost: "Extra Cost (Delivery/Pack)",
    udhaarTitle: "Udhaar (Credit) Khata",
    udhaarList: "Active Udhaar Accounts"
  },
  ur: {
    todayBalance: "Bacha Hua Balance",
    totalUdhaar: "Kul Udhaar",
    planStatus: "Plan",
    tabExpense: "Kharcha",
    tabProfit: "Munafa",
    tabUdhaar: "Udhaar",
    tabInvoice: "Bill / Receipt",
    tabCalc: "Calculator",
    expenseTitle: "Rozana Aamdani aur Kharcha",
    addEntry: "+ Indraj Karein",
    recentEntries: "Taza Indraj",
    clearAll: "Sab Saaf Karein",
    profitTitle: "Dukan Munafa Calculator",
    buyPrice: "Khareed Qeemat (PKR)",
    sellPrice: "Farokht Qeemat (PKR)",
    qty: "Tadaad (Qty)",
    extraCost: "Izafi Kharcha (Delivery)",
    udhaarTitle: "Udhaar Khata Register",
    udhaarList: "Mojooda Udhaar"
  }
};

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        expenses: parsed.expenses || [],
        udhaar: parsed.udhaar || [],
        isPro: !!parsed.isPro,
        shareCount: parsed.shareCount || 0,
        trialInvoiceUnlocked: !!parsed.trialInvoiceUnlocked
      };
    }
  } catch (e) {}
  return { expenses: [], udhaar: [], isPro: false, shareCount: 0, trialInvoiceUnlocked: false };
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  updateStats();
}

function formatPKR(n) {
  const num = Number(n) || 0;
  return "Rs. " + num.toLocaleString("en-PK", { maximumFractionDigits: 2 });
}

function switchTab(name) {
  document.querySelectorAll(".tab").forEach((b) => b.classList.toggle("active", b.dataset.tab === name));
  document.querySelectorAll(".panel").forEach((p) => p.classList.toggle("active", p.id === `tab-${name}`));
}

function updateStats() {
  const balance = state.expenses.reduce((acc, item) => acc + (item.type === "income" ? item.amount : -item.amount), 0);
  const totalUdhaar = state.udhaar.reduce((acc, u) => acc + u.amount, 0);

  const balEl = document.getElementById("stat-balance");
  balEl.textContent = formatPKR(balance);
  balEl.className = "stat-value " + (balance >= 0 ? "text-green" : "text-red");

  document.getElementById("stat-udhaar").textContent = formatPKR(totalUdhaar);
  document.getElementById("stat-plan").textContent = state.isPro ? "PRO ✓" : "Free";

  const proBtn = document.getElementById("pro-status-btn");
  const paywall = document.getElementById("invoice-paywall");
  const invWork = document.getElementById("invoice-workspace");
  const invBadge = document.getElementById("inv-lock-badge");
  const limitNote = document.getElementById("udhaar-limit-note");
  const shareProg = document.getElementById("share-progress");

  if (shareProg) shareProg.textContent = Math.min(3, state.shareCount || 0);

  const canUseInvoice = state.isPro || state.trialInvoiceUnlocked;

  if (state.isPro) {
    proBtn.textContent = "⭐ PRO Active";
    proBtn.classList.remove("btn-pro");
    proBtn.classList.add("btn-secondary");
    limitNote.textContent = "PRO: Unlimited customers";
  } else {
    proBtn.textContent = `🔓 Unlock Pro (Rs. ${SELLER_CONFIG.pricePKR})`;
    limitNote.textContent = `Free: ${state.udhaar.length}/3 customers`;
  }

  if (canUseInvoice) {
    paywall.style.display = "none";
    invWork.classList.remove("locked-blur");
    invBadge.style.display = "none";
  } else {
    paywall.style.display = "block";
    invWork.classList.add("locked-blur");
    invBadge.style.display = "inline";
  }
}

/* ---------- VIRAL WHATSAPP SHARE LOOP ---------- */
function shareAppOnWhatsApp() {
  const text = encodeURIComponent(
    `Pakistan walon! Apna daily hisaab, udhaar khata, profit aur printable bills mobile par rakhein — HisabPro PK (Free try + Rs. 10 Pro): ${SELLER_CONFIG.appUrl}`
  );
  window.open(`https://wa.me/?text=${text}`, "_blank", "noopener");
}

function viralShareForTrial() {
  shareAppOnWhatsApp();
  state.shareCount = (state.shareCount || 0) + 1;
  if (state.shareCount >= 3) {
    state.trialInvoiceUnlocked = true;
    alert("Shukriya! Aapka 1-time Free Invoice Trial unlock ho gaya hai. Unlimited Udhaar & Backup ke liye Rs. 10 Pro unlock karein.");
  }
  saveState();
}

/* ---------- 1. EXPENSE TRACKER ---------- */
document.getElementById("expense-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const desc = document.getElementById("exp-desc").value.trim();
  const amount = parseFloat(document.getElementById("exp-amount").value);
  const type = document.getElementById("exp-type").value;
  if (!desc || !amount) return;

  state.expenses.unshift({
    id: Date.now(),
    desc,
    amount,
    type,
    date: new Date().toLocaleDateString("en-PK")
  });
  saveState();
  renderExpenses();
  e.target.reset();
});

function renderExpenses() {
  const box = document.getElementById("expense-list");
  if (!state.expenses.length) {
    box.innerHTML = `<p class="muted">Abhi koi entry nahi hai. Upar se apna pehla kharcha ya aamdani add karein.</p>`;
    return;
  }
  box.innerHTML = state.expenses
    .map(
      (item) => `
      <div class="list-row">
        <div>
          <strong>${escapeHtml(item.desc)}</strong>
          <div class="list-meta">${item.date} • ${item.type === "income" ? "Income" : "Expense"}</div>
        </div>
        <div class="row-actions">
          <strong class="${item.type === "income" ? "text-green" : "text-red"}">
            ${item.type === "income" ? "+" : "-"}${formatPKR(item.amount)}
          </strong>
          <button class="btn-text-danger mini-btn" onclick="deleteExpense(${item.id})">✕</button>
        </div>
      </div>`
    )
    .join("");
}

function deleteExpense(id) {
  state.expenses = state.expenses.filter((x) => x.id !== id);
  saveState();
  renderExpenses();
}

function clearExpenses() {
  if (!confirm("Delete all expense entries?")) return;
  state.expenses = [];
  saveState();
  renderExpenses();
}

/* ---------- 2. PROFIT CALCULATOR ---------- */
function calcProfit() {
  const cost = parseFloat(document.getElementById("p-cost").value) || 0;
  const sell = parseFloat(document.getElementById("p-sell").value) || 0;
  const qty = parseFloat(document.getElementById("p-qty").value) || 1;
  const extra = parseFloat(document.getElementById("p-extra").value) || 0;

  const totalCost = cost * qty + extra;
  const totalRev = sell * qty;
  const profit = totalRev - totalCost;
  const margin = totalRev > 0 ? (profit / totalRev) * 100 : 0;
  const roi = totalCost > 0 ? (profit / totalCost) * 100 : 0;

  const profEl = document.getElementById("res-profit");
  profEl.textContent = formatPKR(profit);
  profEl.style.color = profit >= 0 ? "var(--green)" : "var(--red)";
  document.getElementById("res-margin").textContent = margin.toFixed(1) + "%";
  document.getElementById("res-roi").textContent = roi.toFixed(1) + "%";
  document.getElementById("res-rev").textContent = formatPKR(totalRev);
}

/* ---------- 3. UDHAAR MANAGER ---------- */
document.getElementById("udhaar-form").addEventListener("submit", (e) => {
  e.preventDefault();
  if (!state.isPro && state.udhaar.length >= 3) {
    openPayModal();
    return;
  }
  const name = document.getElementById("u-name").value.trim();
  const phone = document.getElementById("u-phone").value.trim();
  const amount = parseFloat(document.getElementById("u-amount").value);
  if (!name || !amount) return;

  state.udhaar.unshift({
    id: Date.now(),
    name,
    phone,
    amount,
    date: new Date().toLocaleDateString("en-PK")
  });
  saveState();
  renderUdhaar();
  e.target.reset();
});

function renderUdhaar() {
  const box = document.getElementById("udhaar-list");
  if (!state.udhaar.length) {
    box.innerHTML = `<p class="muted">Koi udhaar baqi nahi hai.</p>`;
    return;
  }
  box.innerHTML = state.udhaar
    .map((u) => {
      const cleanPhone = u.phone.replace(/\D/g, "").replace(/^0/, "92");
      const msg = encodeURIComponent(`Assalam-o-Alaikum ${u.name}, aap ka ${formatPKR(u.amount)} udhaar baqi hai. Baraye meherbani jald ada kar dein. Shukriya!`);
      const waBtn = cleanPhone
        ? `<a class="btn-secondary mini-btn" style="text-decoration:none" href="https://wa.me/${cleanPhone}?text=${msg}" target="_blank" rel="noopener">💬 Remind</a>`
        : "";
      return `
      <div class="list-row">
        <div>
          <strong>${escapeHtml(u.name)}</strong>
          <div class="list-meta">${u.date}${u.phone ? " • " + escapeHtml(u.phone) : ""}</div>
        </div>
        <div class="row-actions">
          <strong class="text-amber">${formatPKR(u.amount)}</strong>
          ${waBtn}
          <button class="btn-primary mini-btn" onclick="markPaid(${u.id})">✓ Paid</button>
        </div>
      </div>`;
    })
    .join("");
}

function markPaid(id) {
  state.udhaar = state.udhaar.filter((u) => u.id !== id);
  saveState();
  renderUdhaar();
}

/* ---------- 4. INVOICE GENERATOR (PRO OR TRIAL) ---------- */
function addInvoiceItem() {
  if (!state.isPro && !state.trialInvoiceUnlocked) return openPayModal();
  const name = document.getElementById("inv-item-name").value.trim();
  const qty = parseFloat(document.getElementById("inv-item-qty").value) || 1;
  const price = parseFloat(document.getElementById("inv-item-price").value) || 0;
  if (!name || price <= 0) return;

  invoiceItems.push({ name, qty, price });
  document.getElementById("inv-item-name").value = "";
  document.getElementById("inv-item-price").value = "";
  renderInvoice();
}

function renderInvoice() {
  document.getElementById("prev-shop").textContent = document.getElementById("inv-shop").value || "My Shop PK";
  document.getElementById("prev-customer").textContent = "Customer: " + (document.getElementById("inv-customer").value || "Walk-in");
  document.getElementById("prev-date").textContent = "Date: " + new Date().toLocaleDateString("en-PK");

  const tbody = document.getElementById("prev-items");
  if (!invoiceItems.length) {
    tbody.innerHTML = `<tr><td colspan="4" style="color:#6b7280;text-align:center;">Add items above to build receipt</td></tr>`;
    document.getElementById("prev-total").textContent = "Rs. 0";
    return;
  }

  let grand = 0;
  tbody.innerHTML = invoiceItems
    .map((it) => {
      const sub = it.qty * it.price;
      grand += sub;
      return `<tr><td>${escapeHtml(it.name)}</td><td>${it.qty}</td><td>${formatPKR(it.price)}</td><td>${formatPKR(sub)}</td></tr>`;
    })
    .join("");
  document.getElementById("prev-total").textContent = formatPKR(grand);
}

function clearInvoice() {
  invoiceItems = [];
  renderInvoice();
}

function printInvoice() {
  if (!state.isPro && !state.trialInvoiceUnlocked) return openPayModal();
  window.print();
}

/* ---------- 5. SMART CALCULATOR ---------- */
function calcSmart() {
  const amount = parseFloat(document.getElementById("c-amount").value) || 0;
  const disc = parseFloat(document.getElementById("c-disc").value) || 0;
  const gst = parseFloat(document.getElementById("c-gst").value) || 0;
  const months = Math.max(1, parseInt(document.getElementById("c-months").value, 10) || 1);

  const discAmt = (amount * disc) / 100;
  const afterDisc = amount - discAmt;
  const gstAmt = (afterDisc * gst) / 100;
  const finalPayable = afterDisc + gstAmt;
  const emi = finalPayable / months;

  document.getElementById("c-res-disc").textContent = formatPKR(discAmt);
  document.getElementById("c-res-gst").textContent = formatPKR(gstAmt);
  document.getElementById("c-res-final").textContent = formatPKR(finalPayable);
  document.getElementById("c-res-emi").textContent = formatPKR(emi) + " / mo";
}

/* ---------- BACKUP / RESTORE (PRO) ---------- */
function exportBackup() {
  if (!state.isPro) return openPayModal();
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `hisabpro-pk-backup-${Date.now()}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

function importBackup(event) {
  if (!state.isPro) return openPayModal();
  const file = event.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const data = JSON.parse(reader.result);
      if (Array.isArray(data.expenses) && Array.isArray(data.udhaar)) {
        state = { ...state, ...data, isPro: state.isPro || !!data.isPro };
        saveState();
        renderExpenses();
        renderUdhaar();
        alert("Backup restored successfully!");
      }
    } catch (e) {
      alert("Invalid backup file.");
    }
  };
  reader.readAsText(file);
}

/* ---------- 10 PKR PAYMENT MODAL & UNLOCK ---------- */
function openPayModal() {
  document.getElementById("seller-method").textContent = SELLER_CONFIG.paymentMethod;
  document.getElementById("seller-number").textContent = SELLER_CONFIG.accountNumber;
  document.getElementById("seller-title").textContent = "Account Title: " + SELLER_CONFIG.accountTitle;

  const waText = encodeURIComponent(
    `Assalam-o-Alaikum! Maine HisabPro PK Pro ke liye Rs. ${SELLER_CONFIG.pricePKR} SadaPay par bhej diye hain. Mera TxID: `
  );
  document.getElementById("wa-proof-link").href = `https://wa.me/${SELLER_CONFIG.whatsappIntl}?text=${waText}`;
  document.getElementById("unlock-msg").textContent = "";
  document.getElementById("pay-modal").classList.remove("hidden");
}

function closePayModal() {
  document.getElementById("pay-modal").classList.add("hidden");
}

function copySellerNumber() {
  navigator.clipboard.writeText(SELLER_CONFIG.accountNumber).then(() => {
    alert("SadaPay Number copied: " + SELLER_CONFIG.accountNumber);
  });
}

function verifyUnlockCode() {
  const input = document.getElementById("unlock-code-input").value.trim().toUpperCase();
  const msg = document.getElementById("unlock-msg");
  if (SELLER_CONFIG.validCodes.includes(input)) {
    state.isPro = true;
    saveState();
    msg.style.color = "var(--green)";
    msg.textContent = "✓ Unlocked! HisabPro PK Pro is now active on your device.";
    setTimeout(closePayModal, 1100);
  } else {
    msg.style.color = "var(--red)";
    msg.textContent = "Invalid code. SadaPay par Rs. 10 bhej kar WhatsApp par valid unlock code lein.";
  }
}

/* ---------- LANGUAGE TOGGLE ---------- */
document.getElementById("lang-toggle").addEventListener("click", () => {
  isUrdu = !isUrdu;
  const dict = isUrdu ? I18N.ur : I18N.en;
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.dataset.i18n;
    if (dict[key]) el.textContent = dict[key];
  });
});

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// Init
updateStats();
renderExpenses();
renderUdhaar();
renderInvoice();
