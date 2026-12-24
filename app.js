// =============================================================
// Everyday Decision Helper — Lab Edition
// Tip: Try editing the DECKS below, save, and watch it update!
// =============================================================

const DECKS = {
  dinner: [
    { id: 1, text: "Homemade pasta & garlic bread", energy: "medium", budget: "$" },
    { id: 2, text: "Order local takeout", energy: "low", budget: "$$" },
    { id: 3, text: "15-minute stir-fry", energy: "medium", budget: "$" },
    { id: 4, text: "Grilled cheese & tomato soup", energy: "low", budget: "free" },
    { id: 5, text: "Try a new taco or ramen spot", energy: "high", budget: "$$" }
  ],
  freetime: [
    { id: 10, text: "Go for a 20-minute walk with a podcast", energy: "low", budget: "free" },
    { id: 11, text: "Watch a documentary or movie", energy: "low", budget: "free" },
    { id: 12, text: "Work on a creative hobby for 45 mins", energy: "medium", budget: "free" },
    { id: 13, text: "Grab coffee at a new café", energy: "medium", budget: "$" },
    { id: 14, text: "Hit the gym or try a new workout", energy: "high", budget: "free" }
  ],
  weekend: [
    { id: 20, text: "Visit a local farmers market", energy: "medium", budget: "$" },
    { id: 21, text: "Take a scenic hike or park trip", energy: "high", budget: "free" },
    { id: 22, text: "Host a board game or movie night", energy: "medium", budget: "$" },
    { id: 23, text: "Full recharge day at home", energy: "low", budget: "free" },
    { id: 24, text: "Explore a nearby town or museum", energy: "high", budget: "$$" }
  ],
  custom: [
    { id: 30, text: "Option A", energy: "medium", budget: "free" },
    { id: 31, text: "Option B", energy: "medium", budget: "free" }
  ]
};

// App state
let currentMode = "quick";
let currentDeck = "dinner";
let quickOptions = JSON.parse(JSON.stringify(DECKS.dinner));
let lastPicked = null;
let pickHistory = [];
let isSpinning = false;

// Weigh It Out state
let criteria = [
  { id: "c1", name: "Excitement / Fun", weight: 4 },
  { id: "c2", name: "Affordability", weight: 3 },
  { id: "c3", name: "Time Friendly", weight: 3 },
  { id: "c4", name: "Long-Term Value", weight: 5 }
];

let weighOptions = [
  { id: "o1", name: "Start a New Creative Hobby", scores: { c1: 5, c2: 4, c3: 3, c4: 5 } },
  { id: "o2", name: "Upgrade Home Setup", scores: { c1: 3, c2: 2, c3: 4, c4: 4 } },
  { id: "o3", name: "Plan a Weekend Getaway", scores: { c1: 5, c2: 2, c3: 3, c4: 3 } }
];

// ---------- Mode Switching ----------
function switchMode(mode) {
  currentMode = mode;
  document.getElementById("view-quick").classList.toggle("hidden", mode !== "quick");
  document.getElementById("view-weigh").classList.toggle("hidden", mode !== "weigh");

  const tabQ = document.getElementById("tab-quick");
  const tabW = document.getElementById("tab-weigh");

  const activeClass = "px-3 py-1.5 text-xs font-medium rounded-md bg-indigo-600 text-white transition-colors cursor-pointer";
  const inactiveClass = "px-3 py-1.5 text-xs font-medium rounded-md text-slate-400 hover:text-slate-100 transition-colors cursor-pointer";

  tabQ.className = mode === "quick" ? activeClass : inactiveClass;
  tabW.className = mode === "weigh" ? activeClass : inactiveClass;

  if (mode === "weigh") renderWeigh();
}

// ---------- Quick Pick Logic ----------
function loadDeck(name) {
  currentDeck = name;
  quickOptions = JSON.parse(JSON.stringify(DECKS[name]));
  lastPicked = null;
  document.getElementById("result-label").textContent = "Ready when you are";
  document.getElementById("result-display").textContent = "Click below to pick";
  document.getElementById("result-meta").textContent = "";
  document.getElementById("btn-lock").classList.add("hidden");
  updateDeckButtons();
  renderQuickList();
}

function updateDeckButtons() {
  document.querySelectorAll(".deck-btn").forEach((btn) => {
    const active = btn.dataset.deck === currentDeck;
    btn.className = active
      ? "deck-btn px-3 py-1.5 text-xs font-medium rounded-full bg-indigo-600 text-white border border-transparent transition-colors cursor-pointer"
      : "deck-btn px-3 py-1.5 text-xs font-medium rounded-full bg-slate-900 text-slate-200 border border-slate-800 hover:bg-slate-800 transition-colors cursor-pointer";
  });
}

function getFilteredOptions() {
  const energy = document.getElementById("filter-energy").value;
  const budget = document.getElementById("filter-budget").value;
  return quickOptions.filter((opt) => {
    if (energy !== "all" && opt.energy !== energy) return false;
    if (budget !== "all" && opt.budget !== budget) return false;
    return true;
  });
}

function resetFilters() {
  document.getElementById("filter-energy").value = "all";
  document.getElementById("filter-budget").value = "all";
  renderQuickList();
}

function renderQuickList() {
  const filtered = getFilteredOptions();
  document.getElementById("option-count").textContent = `(${filtered.length} matching)`;
  const list = document.getElementById("quick-list");

  if (filtered.length === 0) {
    list.innerHTML = `<li class="py-4 text-center text-slate-400">No options match those filters. Try resetting filters or adding a new option!</li>`;
    return;
  }

  list.innerHTML = filtered
    .map(
      (opt) => `
      <li class="py-2.5 flex items-center justify-between gap-3">
        <span class="font-medium">${escapeHtml(opt.text)}</span>
        <div class="flex items-center gap-2 shrink-0">
          <span class="px-2 py-0.5 rounded-full bg-slate-950 border border-slate-800 text-slate-400">${opt.energy}</span>
          <span class="px-2 py-0.5 rounded-full bg-slate-950 border border-slate-800 text-slate-400">${opt.budget}</span>
          <button onclick="removeQuickOption(${opt.id})" class="text-slate-400 hover:text-rose-400 px-1 cursor-pointer" title="Remove">&times;</button>
        </div>
      </li>
    `
    )
    .join("");
}

function addQuickOption(e) {
  e.preventDefault();
  const input = document.getElementById("new-option-text");
  const text = input.value.trim();
  if (!text) return;

  quickOptions.push({
    id: Date.now(),
    text,
    energy: document.getElementById("new-option-energy").value,
    budget: document.getElementById("new-option-budget").value
  });
  input.value = "";
  renderQuickList();
}

function removeQuickOption(id) {
  quickOptions = quickOptions.filter((o) => o.id !== id);
  renderQuickList();
}

function spinDecision() {
  if (isSpinning) return;
  const pool = getFilteredOptions();
  const display = document.getElementById("result-display");
  const label = document.getElementById("result-label");
  const meta = document.getElementById("result-meta");
  const lockBtn = document.getElementById("btn-lock");

  if (pool.length === 0) {
    label.textContent = "No matching options";
    display.textContent = "Reset filters or add an option";
    meta.textContent = "";
    lockBtn.classList.add("hidden");
    return;
  }

  isSpinning = true;
  lockBtn.classList.add("hidden");
  label.textContent = "Picking...";
  meta.textContent = "";

  let ticks = 0;
  const totalTicks = 12;
  const interval = setInterval(() => {
    const rand = pool[Math.floor(Math.random() * pool.length)];
    display.textContent = rand.text;
    ticks++;
    if (ticks >= totalTicks) {
      clearInterval(interval);
      let finalPick = pool[Math.floor(Math.random() * pool.length)];
      if (pool.length > 1 && lastPicked && finalPick.id === lastPicked.id) {
        finalPick = pool.find((o) => o.id !== lastPicked.id) || finalPick;
      }
      lastPicked = finalPick;
      label.textContent = "Your Pick";
      display.textContent = finalPick.text;
      display.classList.remove("pop-in");
      void display.offsetWidth;
      display.classList.add("pop-in");
      meta.textContent = `Energy: ${finalPick.energy} • Budget: ${finalPick.budget}`;
      lockBtn.classList.remove("hidden");
      isSpinning = false;
    }
  }, 65);
}

function lockDecision() {
  if (!lastPicked) return;
  pickHistory.unshift(lastPicked.text);
  if (pickHistory.length > 6) pickHistory.pop();
  renderHistory();
  document.getElementById("result-label").textContent = "Locked In!";
  document.getElementById("btn-lock").classList.add("hidden");
}

function renderHistory() {
  const card = document.getElementById("history-card");
  const list = document.getElementById("history-list");
  if (pickHistory.length === 0) {
    card.classList.add("hidden");
    return;
  }
  card.classList.remove("hidden");
  list.innerHTML = pickHistory
    .map((item) => `<span class="px-2.5 py-1 rounded-full bg-slate-950 border border-slate-800 text-xs">${escapeHtml(item)}</span>`)
    .join("");
}

function clearHistory() {
  pickHistory = [];
  renderHistory();
}

// ---------- Weigh It Out Logic ----------
function renderWeigh() {
  const cList = document.getElementById("criteria-list");
  cList.innerHTML = criteria
    .map(
      (c) => `
      <div class="bg-slate-950 border border-slate-800 rounded-lg p-3 space-y-1.5">
        <div class="flex items-center justify-between text-xs">
          <span class="font-medium">${escapeHtml(c.name)}</span>
          <div class="flex items-center gap-2">
            <span class="font-mono text-indigo-400 font-semibold">${c.weight}/5</span>
            ${criteria.length > 1 ? `<button onclick="removeCriterion('${c.id}')" class="text-slate-400 hover:text-rose-400 cursor-pointer">&times;</button>` : ""}
          </div>
        </div>
        <input type="range" min="1" max="5" value="${c.weight}" oninput="updateWeight('${c.id}', this.value)" class="w-full accent-indigo-500 cursor-pointer" />
      </div>
    `
    )
    .join("");

  const oList = document.getElementById("weigh-options");
  oList.innerHTML = weighOptions
    .map(
      (opt) => `
      <div class="bg-slate-950 border border-slate-800 rounded-lg p-3.5 space-y-2.5">
        <div class="flex items-center justify-between">
          <span class="text-sm font-medium">${escapeHtml(opt.name)}</span>
          ${weighOptions.length > 1 ? `<button onclick="removeWeighOption('${opt.id}')" class="text-xs text-slate-400 hover:text-rose-400 cursor-pointer">Remove</button>` : ""}
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2">
          ${criteria
            .map((c) => {
              const val = opt.scores[c.id] || 3;
              return `
                <div class="flex items-center justify-between gap-2 text-xs">
                  <span class="text-slate-400 truncate">${escapeHtml(c.name)}</span>
                  <div class="flex items-center gap-2 shrink-0">
                    <input type="range" min="1" max="5" value="${val}" oninput="updateScore('${opt.id}', '${c.id}', this.value)" class="w-20 accent-indigo-500 cursor-pointer" />
                    <span class="font-mono w-4 text-right">${val}</span>
                  </div>
                </div>
              `;
            })
            .join("")}
        </div>
      </div>
    `
    )
    .join("");

  const maxPossible = criteria.reduce((sum, c) => sum + c.weight * 5, 0) || 1;
  const ranked = weighOptions
    .map((opt) => {
      const total = criteria.reduce((sum, c) => sum + (opt.scores[c.id] || 3) * c.weight, 0);
      const pct = Math.round((total / maxPossible) * 100);
      return { ...opt, total, pct };
    })
    .sort((a, b) => b.total - a.total);

  const winnerBox = document.getElementById("weigh-winner");
  winnerBox.innerHTML = `
    <div class="flex items-center justify-between">
      <span class="text-xs uppercase tracking-wider text-slate-400">Live Ranking</span>
      <span class="text-xs font-medium text-indigo-400">Top Match: ${escapeHtml(ranked[0]?.name || "—")}</span>
    </div>
    <div class="space-y-2">
      ${ranked
        .map(
          (r, idx) => `
          <div class="space-y-1">
            <div class="flex items-center justify-between text-xs">
              <span class="${idx === 0 ? "font-semibold" : "text-slate-400"}">${idx + 1}. ${escapeHtml(r.name)}</span>
              <span class="font-mono">${r.pct}%</span>
            </div>
            <div class="w-full h-2 rounded-full bg-slate-950 overflow-hidden border border-slate-800">
              <div class="h-full rounded-full transition-all duration-200 ${idx === 0 ? "bg-indigo-500" : "bg-slate-600"}" style="width: ${r.pct}%;"></div>
            </div>
          </div>
        `
        )
        .join("")}
    </div>
  `;
}

function updateWeight(cId, val) {
  const c = criteria.find((x) => x.id === cId);
  if (c) c.weight = Number(val);
  renderWeigh();
}

function updateScore(oId, cId, val) {
  const opt = weighOptions.find((x) => x.id === oId);
  if (opt) opt.scores[cId] = Number(val);
  renderWeigh();
}

function addCriterion(e) {
  e.preventDefault();
  const input = document.getElementById("new-criterion-name");
  const name = input.value.trim();
  if (!name) return;
  const id = "c" + Date.now();
  criteria.push({ id, name, weight: 3 });
  weighOptions.forEach((o) => (o.scores[id] = 3));
  input.value = "";
  renderWeigh();
}

function removeCriterion(id) {
  criteria = criteria.filter((c) => c.id !== id);
  renderWeigh();
}

function addWeighOption(e) {
  e.preventDefault();
  const input = document.getElementById("new-weigh-option");
  const name = input.value.trim();
  if (!name) return;
  const scores = {};
  criteria.forEach((c) => (scores[c.id] = 3));
  weighOptions.push({ id: "o" + Date.now(), name, scores });
  input.value = "";
  renderWeigh();
}

function removeWeighOption(id) {
  weighOptions = weighOptions.filter((o) => o.id !== id);
  renderWeigh();
}

function escapeHtml(str) {
  return str.replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
}

// Start the app
switchMode("quick");
loadDeck("dinner");
