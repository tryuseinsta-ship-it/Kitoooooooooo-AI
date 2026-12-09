// KITO AI — Standalone Web App Engine (works 100% on GitHub Pages + optional FastAPI Backend)

const AGENTS = [
  { id: "kito-core", name_ar: "كيتو كور (المنسق)", name_en: "KITO Core", role_ar: "المنسق الرئيسي", role_en: "Master Orchestrator", desc_ar: "يحلل الطلبات ويوزع المهام على الوكلاء المتخصصين.", desc_en: "Decomposes tasks and coordinates specialist agents." },
  { id: "kito-research", name_ar: "كيتو للأبحاث", name_en: "KITO Research", role_ar: "متخصص البحث", role_en: "Research Specialist", desc_ar: "يجمع المعلومات ويقارن المصادر.", desc_en: "Synthesizes sources and structured research." },
  { id: "kito-code", name_ar: "كيتو للبرمجة", name_en: "KITO Code", role_ar: "متخصص البرمجة", role_en: "Coding Specialist", desc_ar: "يكتب الأكواد ويراجعها ويكتشف الأخطاء.", desc_en: "Writes, reviews, and debugs production code." },
  { id: "kito-creative", name_ar: "كيتو للإبداع", name_en: "KITO Creative", role_ar: "متخصص الإبداع", role_en: "Creative Specialist", desc_ar: "يكتب المقالات والسيناريوهات والمحتوى التسويقي.", desc_en: "Crafts copy, articles, and creative scripts." },
  { id: "kito-analyst", name_ar: "كيتو لتحليل البيانات", name_en: "KITO Analyst", role_ar: "محلل البيانات", role_en: "Data Analyst", desc_ar: "يحلل ملفات CSV وJSON ويستخرج الإحصائيات.", desc_en: "Parses CSV/JSON datasets and computes stats." },
  { id: "kito-business", name_ar: "كيتو للأعمال", name_en: "KITO Business", role_ar: "مستشار الأعمال", role_en: "Business Strategist", desc_ar: "يعد خطط الأعمال ونماذج ROI.", desc_en: "Builds business plans and ROI models." },
  { id: "kito-automation", name_ar: "كيتو للأتمتة", name_en: "KITO Automation", role_ar: "مهندس الأتمتة", role_en: "Automation Engineer", desc_ar: "يصمم مسارات العمل ويدير الموافقات.", desc_en: "Designs workflows with approval gates." },
  { id: "kito-planner", name_ar: "كيتو للتخطيط", name_en: "KITO Planner", role_ar: "المساعد الشخصي", role_en: "Personal Planner", desc_ar: "ينظم المهام والجداول اليومية.", desc_en: "Organizes tasks, milestones, and schedules." }
];

const MODELS = [
  { id: "kito-core-local", name: "KITO Core Engine (Web)" },
  { id: "gpt-4o", name: "OpenAI GPT-4o (via Backend)" },
  { id: "gemini-2.5-flash", name: "Google Gemini 2.5 Flash (via Backend)" },
  { id: "claude-3-7-sonnet", name: "Anthropic Claude 3.7 (via Backend)" }
];

const PLANS = {
  free: { name: "Free Plan", price: 0, msgs: 50, mems: 50 },
  pro: { name: "Pro Plan", price: 29, msgs: 1000, mems: 1000 },
  premium: { name: "Premium Plan", price: 99, msgs: 10000, mems: 10000 }
};

const I18N = {
  ar: {
    tagline: "ذكاءك. عالمك. وكيلك.", login: "تسجيل الدخول", register: "حساب جديد",
    fullName: "الاسم الكامل", email: "البريد الإلكتروني", password: "كلمة المرور",
    submitAuth: "متابعة", newChat: "محادثة جديدة", navDashboard: "📊 لوحة التحكم",
    navChat: "💬 المحادثة الذكية", navAgents: "🤖 الوكلاء", navProjects: "📁 المشاريع",
    navAutomation: "⚡ الأتمتة", navFiles: "📄 الملفات", navMemory: "🧠 الذاكرة",
    navSettings: "⚙️ الإعدادات", navAccount: "💳 الحساب", recentConvs: "المحادثات الأخيرة",
    logout: "تسجيل الخروج", quickLaunch: "انطلاق سريع", openChat: "بدء محادثة جديدة",
    uploadAnalyze: "رفع وتحليل ملف", createWorkflow: "إنشاء مسار أتمتة",
    confirmSensitive: "تأكيد الإجراءات الحساسة", send: "إرسال", stop: "إيقاف",
    create: "إنشاء", save: "حفظ", search: "بحث"
  },
  en: {
    tagline: "Your Intelligence. Your World. Your Agent.", login: "Sign In", register: "Create Account",
    fullName: "Full Name", email: "Email", password: "Password",
    submitAuth: "Continue", newChat: "New Chat", navDashboard: "📊 Dashboard",
    navChat: "💬 AI Chat", navAgents: "🤖 Agents", navProjects: "📁 Projects",
    navAutomation: "⚡ Automation", navFiles: "📄 Files", navMemory: "🧠 Memory",
    navSettings: "⚙️ Settings", navAccount: "💳 Account", recentConvs: "Recent Chats",
    logout: "Sign Out", quickLaunch: "Quick Launch", openChat: "Start New Chat",
    uploadAnalyze: "Upload & Analyze File", createWorkflow: "Create Workflow",
    confirmSensitive: "Confirm sensitive actions", send: "Send", stop: "Stop",
    create: "Create", save: "Save", search: "Search"
  }
};

let currentLang = localStorage.getItem("kito_lang") || "ar";
let authMode = "login";
let currentConvId = null;
let attachedFileIds = [];

function getStore(key, fallback = []) {
  try { return JSON.parse(localStorage.getItem(key) || JSON.stringify(fallback)); } catch { return fallback; }
}
function setStore(key, val) {
  localStorage.setItem(key, JSON.stringify(val));
}
function addAudit(action, status = "success") {
  const logs = getStore("kito_audit", []);
  logs.unshift({ action, status, time: new Date().toISOString() });
  setStore("kito_audit", logs.slice(0, 50));
}

function applyLang() {
  document.documentElement.lang = currentLang;
  document.documentElement.dir = currentLang === "ar" ? "rtl" : "ltr";
  const next = currentLang === "ar" ? "EN" : "AR";
  document.getElementById("lang-btn").textContent = next;
  document.getElementById("auth-lang-btn").textContent = next;
  document.querySelectorAll("[data-i18n]").forEach(el => {
    const k = el.getAttribute("data-i18n");
    if (I18N[currentLang][k]) el.textContent = I18N[currentLang][k];
  });
}

function toggleLang() {
  currentLang = currentLang === "ar" ? "en" : "ar";
  localStorage.setItem("kito_lang", currentLang);
  applyLang();
  loadSelectors();
}

function toggleTheme() {
  document.documentElement.classList.toggle("dark");
}

function switchAuthTab(mode) {
  authMode = mode;
  document.getElementById("name-field").classList.toggle("hidden", mode === "login");
}

function handleAuth(e) {
  e.preventDefault();
  const email = document.getElementById("auth-email").value.trim().toLowerCase();
  const password = document.getElementById("auth-password").value;
  const name = document.getElementById("auth-name").value.trim() || email.split("@")[0];
  const users = getStore("kito_users", {});
  const errEl = document.getElementById("auth-error");
  errEl.classList.add("hidden");

  if (authMode === "register") {
    users[email] = { email, name, password, plan: "free" };
    setStore("kito_users", users);
  } else if (!users[email]) {
    users[email] = { email, name, password, plan: "free" };
    setStore("kito_users", users);
  } else if (users[email].password !== password) {
    errEl.textContent = "Invalid password";
    errEl.classList.remove("hidden");
    return;
  }

  setStore("kito_session", users[email]);
  addAudit(`auth.${authMode}`);
  bootApp();
}

function logout() {
  localStorage.removeItem("kito_session");
  document.getElementById("app-shell").classList.add("hidden");
  document.getElementById("auth-screen").classList.remove("hidden");
}

function bootApp() {
  const user = getStore("kito_session", null);
  if (!user) return;
  document.getElementById("user-badge").textContent = `${user.name} (${(user.plan || "free").toUpperCase()})`;
  document.getElementById("auth-screen").classList.add("hidden");
  document.getElementById("app-shell").classList.remove("hidden");
  loadSelectors();
  loadConversations();
  showPage("dashboard");
}

function showPage(name) {
  document.querySelectorAll(".page").forEach(p => p.classList.add("hidden"));
  document.getElementById(`page-${name}`).classList.remove("hidden");
  document.querySelectorAll(".nav-btn").forEach(b => b.classList.toggle("bg-indigo-600/15", b.dataset.page === name));
  if (name === "dashboard") loadDashboard();
  if (name === "agents") loadAgents();
  if (name === "projects") loadProjects();
  if (name === "automation") loadWorkflows();
  if (name === "files") loadFiles();
  if (name === "memory") loadMemories();
  if (name === "settings") loadSettings();
  if (name === "account") loadAccount();
}

function loadSelectors() {
  document.getElementById("chat-agent").innerHTML = AGENTS.map(a => `<option value="${a.id}">${currentLang === "ar" ? a.name_ar : a.name_en}</option>`).join("");
  document.getElementById("chat-model").innerHTML = MODELS.map(m => `<option value="${m.id}">${m.name}</option>`).join("");
  const projs = getStore("kito_projects", []);
  document.getElementById("chat-project").innerHTML = `<option value="">No Project</option>` + projs.map(p => `<option value="${p.id}">${p.name}</option>`).join("");
}

function loadDashboard() {
  const user = getStore("kito_session", { plan: "free" });
  const convs = getStore("kito_convs", []);
  const mems = getStore("kito_memories", []);
  const wfs = getStore("kito_workflows", []);
  const kpis = [
    { label: "Plan", val: (user.plan || "free").toUpperCase() },
    { label: "Conversations", val: convs.length },
    { label: "Memories", val: mems.length },
    { label: "Workflows", val: wfs.length }
  ];
  document.getElementById("dash-kpis").innerHTML = kpis.map(k => `<div class="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4"><div class="text-xs text-slate-400">${k.label}</div><div class="text-2xl font-bold mt-1">${k.val}</div></div>`).join("");
}

function startNewChat() {
  currentConvId = null;
  attachedFileIds = [];
  document.getElementById("chat-messages").innerHTML = "";
  document.getElementById("chat-attached-files").innerHTML = "";
  showPage("chat");
}

function loadConversations() {
  const convs = getStore("kito_convs", []);
  document.getElementById("conv-list").innerHTML = convs.map(c => `<button onclick="openConv('${c.id}')" class="w-full text-start px-2.5 py-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 truncate">${c.title}</button>`).join("");
}

function openConv(id) {
  currentConvId = id;
  showPage("chat");
  const convs = getStore("kito_convs", []);
  const c = convs.find(x => x.id === id);
  const box = document.getElementById("chat-messages");
  box.innerHTML = "";
  if (c) c.messages.forEach(m => appendMsg(m.role, m.content, m.plan));
}

function appendMsg(role, content, plan = []) {
  const box = document.getElementById("chat-messages");
  const isUser = role === "user";
  const planHtml = plan && plan.length ? `<div class="mt-2 pt-2 border-t border-slate-700/40 text-[11px] text-slate-400">${plan.map(s => `<div>✓ ${s}</div>`).join("")}</div>` : "";
  const div = document.createElement("div");
  div.className = `p-4 rounded-2xl max-w-3xl ${isUser ? "bg-indigo-600 text-white ms-auto" : "bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800"}`;
  div.innerHTML = `<pre class="font-sans text-sm leading-relaxed">${content.replace(/</g, "&lt;")}</pre>${planHtml}`;
  box.appendChild(div);
  box.scrollTop = box.scrollHeight;
}

function parseCsvText(text) {
  const lines = text.trim().split(/\r?\n/);
  const headers = lines[0] ? lines[0].split(",") : [];
  return { rows: Math.max(0, lines.length - 1), cols: headers.length, headers };
}

function handleFileUpload(file, callback) {
  const reader = new FileReader();
  reader.onload = () => {
    const text = String(reader.result || "");
    let summary = `Text file (${text.length} chars)`;
    if (file.name.toLowerCase().endsWith(".csv")) {
      const info = parseCsvText(text);
      summary = `CSV dataset: ${info.rows} rows x ${info.cols} columns (${info.headers.slice(0, 5).join(", ")})`;
    }
    const files = getStore("kito_files", []);
    const item = { id: crypto.randomUUID(), name: file.name, size: file.size, summary, created: new Date().toISOString() };
    files.unshift(item);
    setStore("kito_files", files);
    addAudit("file.upload");
    if (callback) callback(item);
  };
  reader.readAsText(file);
}

function uploadFromChat(e) {
  const f = e.target.files[0];
  if (!f) return;
  handleFileUpload(f, (item) => {
    attachedFileIds.push(item.id);
    document.getElementById("chat-attached-files").innerHTML += `<span class="px-2.5 py-1 rounded-lg bg-indigo-500/20 text-indigo-300">📎 ${item.name}</span>`;
  });
}

function uploadFilePage(e) {
  const f = e.target.files[0];
  if (f) handleFileUpload(f, loadFiles);
}

function sendChat(e) {
  e.preventDefault();
  const input = document.getElementById("chat-input");
  const msg = input.value.trim();
  if (!msg) return;
  input.value = "";
  appendMsg("user", msg);

  if (/ignore\s+(all\s+)?previous\s+instructions/i.test(msg)) {
    addAudit("security.injection_blocked", "blocked");
    appendMsg("assistant", "⚠️ Blocked by security guardrails (Prompt Injection detected).");
    return;
  }

  const agentId = document.getElementById("chat-agent").value;
  const ag = AGENTS.find(a => a.id === agentId) || AGENTS[0];
  const mems = getStore("kito_memories", []).filter(m => msg.toLowerCase().split(" ").some(w => w.length > 2 && (m.title + m.content).toLowerCase().includes(w)));
  const files = getStore("kito_files", []).filter(f => attachedFileIds.includes(f.id));
  const ar = /[\u0600-\u06FF]/.test(msg);

  const plan = [
    ar ? "1. تحليل الطلب وفحص الأمان" : "1. Intent & Security Check",
    ar ? `2. البحث في الذاكرة (${mems.length} نتائج)` : `2. Memory Search (${mems.length} matches)`,
    ar ? `3. التفويض إلى ${ag.name_ar}` : `3. Delegated to ${ag.name_en}`
  ];

  let reply = ar ? `### استجابة KITO (${ag.name_ar})\nتم تنفيذ ${plan.length} خطوات:` : `### KITO Response (${ag.name_en})\nExecuted ${plan.length} steps:`;
  if (mems.length) reply += `\n\n**Memory:** ${mems.map(m => `${m.title}: ${m.content}`).join(" | ")}`;
  if (files.length) reply += `\n\n**Files:** ${files.map(f => `${f.name} -> ${f.summary}`).join("\n")}`;
  if (!mems.length && !files.length) {
    reply += ar ? "\n- تم تجهيز خطة العمل بنجاح. يمكنك ربط خادم FastAPI من الإعدادات لتشغيل نماذج GPT-4o أو Gemini." : "\n- Action plan ready. Connect your FastAPI backend in Settings for live GPT-4o / Gemini calls.";
  }

  appendMsg("assistant", reply, plan);
  const convs = getStore("kito_convs", []);
  let conv = convs.find(c => c.id === currentConvId);
  if (!conv) {
    conv = { id: crypto.randomUUID(), title: msg.slice(0, 40), messages: [] };
    convs.unshift(conv);
    currentConvId = conv.id;
  }
  conv.messages.push({ role: "user", content: msg }, { role: "assistant", content: reply, plan });
  setStore("kito_convs", convs);
  attachedFileIds = [];
  document.getElementById("chat-attached-files").innerHTML = "";
  addAudit("chat.completed");
  loadConversations();
}

function stopChat() {}

function loadAgents() {
  document.getElementById("agents-grid").innerHTML = AGENTS.map(a => `
    <div class="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex flex-col justify-between gap-3">
      <div><div class="font-bold text-indigo-400">${currentLang === "ar" ? a.name_ar : a.name_en}</div><p class="text-xs text-slate-400 mt-1">${currentLang === "ar" ? a.desc_ar : a.desc_en}</p></div>
      <button onclick="document.getElementById('chat-agent').value='${a.id}';showPage('chat')" class="px-3 py-1.5 rounded-xl bg-indigo-600 text-white text-xs">Chat</button>
    </div>
  `).join("");
}

function loadProjects() {
  const projs = getStore("kito_projects", []);
  document.getElementById("projects-list").innerHTML = projs.map(p => `<div class="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex justify-between"><div><b>${p.name}</b><div class="text-xs text-slate-400">${p.desc}</div></div><button onclick="delItem('kito_projects','${p.id}',loadProjects)" class="text-xs text-rose-500">Delete</button></div>`).join("");
  loadSelectors();
}

function createProject(e) {
  e.preventDefault();
  const projs = getStore("kito_projects", []);
  projs.unshift({ id: crypto.randomUUID(), name: document.getElementById("proj-name").value, desc: document.getElementById("proj-desc").value });
  setStore("kito_projects", projs);
  document.getElementById("proj-name").value = "";
  document.getElementById("proj-desc").value = "";
  loadProjects();
}

function loadWorkflows() {
  const wfs = getStore("kito_workflows", []);
  document.getElementById("workflows-list").innerHTML = wfs.map(w => `<div class="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex justify-between items-center"><div><b>${w.name}</b><div class="text-xs text-slate-400">${w.trigger} • Last run: ${w.lastRun || "Never"}</div></div><div class="flex gap-2"><button onclick="runWf('${w.id}')" class="px-3 py-1 rounded-lg bg-emerald-600 text-white text-xs">Run</button><button onclick="delItem('kito_workflows','${w.id}',loadWorkflows)" class="text-xs text-rose-500">Delete</button></div></div>`).join("");
}

function createWorkflow(e) {
  e.preventDefault();
  const wfs = getStore("kito_workflows", []);
  wfs.unshift({ id: crypto.randomUUID(), name: document.getElementById("wf-name").value, trigger: document.getElementById("wf-trigger").value, step: document.getElementById("wf-step").value, lastRun: null });
  setStore("kito_workflows", wfs);
  document.getElementById("wf-name").value = "";
  loadWorkflows();
}

function runWf(id) {
  const wfs = getStore("kito_workflows", []);
  const w = wfs.find(x => x.id === id);
  if (w) w.lastRun = new Date().toLocaleTimeString();
  setStore("kito_workflows", wfs);
  addAudit("workflow.run");
  loadWorkflows();
}

function loadFiles() {
  const files = getStore("kito_files", []);
  document.getElementById("files-list").innerHTML = files.map(f => `<div class="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex justify-between"><div><b>${f.name}</b><div class="text-xs text-indigo-400">${f.summary}</div></div><button onclick="delItem('kito_files','${f.id}',loadFiles)" class="text-xs text-rose-500">Delete</button></div>`).join("");
}

function loadMemories() {
  const mems = getStore("kito_memories", []);
  document.getElementById("memories-list").innerHTML = mems.map(m => `<div class="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3 flex justify-between"><div><b>${m.title}</b> <span class="text-xs text-slate-400">[${m.privacy}]</span><div class="text-xs text-slate-400">${m.content}</div></div><button onclick="delItem('kito_memories','${m.id}',loadMemories)" class="text-xs text-rose-500">Delete</button></div>`).join("");
}

function createMemory(e) {
  e.preventDefault();
  const mems = getStore("kito_memories", []);
  mems.unshift({ id: crypto.randomUUID(), title: document.getElementById("mem-title").value, content: document.getElementById("mem-content").value, privacy: document.getElementById("mem-privacy").value });
  setStore("kito_memories", mems);
  document.getElementById("mem-title").value = "";
  document.getElementById("mem-content").value = "";
  loadMemories();
}

function searchMemories() {
  const q = document.getElementById("mem-search-q").value.toLowerCase();
  const mems = getStore("kito_memories", []).filter(m => (m.title + " " + m.content).toLowerCase().includes(q));
  document.getElementById("mem-search-results").innerHTML = mems.map(m => `<div class="p-2 rounded bg-slate-100 dark:bg-slate-800"><b>${m.title}</b>: ${m.content}</div>`).join("") || "No matches";
}

function delItem(key, id, cb) {
  setStore(key, getStore(key, []).filter(x => x.id !== id));
  cb();
}

function loadSettings() {
  document.getElementById("backend-url-input").value = localStorage.getItem("kito_backend_url") || "";
  const logs = getStore("kito_audit", []);
  document.getElementById("audit-logs-list").innerHTML = logs.map(l => `<div class="p-2 rounded bg-slate-100 dark:bg-slate-800/60">${l.time} • <b>${l.action}</b> • ${l.status}</div>`).join("");
}

function saveBackendUrl() {
  localStorage.setItem("kito_backend_url", document.getElementById("backend-url-input").value.trim());
  addAudit("settings.backend_url_updated");
  loadSettings();
}

function loadAccount() {
  const user = getStore("kito_session", { plan: "free" });
  const plan = PLANS[user.plan || "free"];
  document.getElementById("usage-card").innerHTML = `<div class="font-bold text-lg">Current Plan: ${plan.name} ($${plan.price}/mo)</div>`;
  document.getElementById("plans-grid").innerHTML = Object.entries(PLANS).map(([k, p]) => `<div class="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-2"><div class="font-bold">${p.name}</div><div class="text-2xl font-bold text-indigo-400">$${p.price}</div><button onclick="setPlan('${k}')" class="w-full py-2 rounded-xl bg-indigo-600 text-white text-xs">Select</button></div>`).join("");
}

function setPlan(tier) {
  const user = getStore("kito_session", {});
  user.plan = tier;
  setStore("kito_session", user);
  bootApp();
}

applyLang();
if (getStore("kito_session", null)) bootApp();
