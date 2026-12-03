'use strict';

const K = {
  username: 'bg_founder_username',
  founder: 'bg_founder',
  notes: 'bg_daily_notes',
  tasks: 'bg_daily_tasks',
  flows: 'bg_flows',
  kanban: 'bg_kanban',
  calc: 'bg_calc',
  filter: 'bg_agent_filter',
  settings: 'bg_settings',
  customPasscode: 'bg_custom_passcode',
  securityV2Ready: 'bg_security_v2_ready',
  layout: 'bg_layout',
};

/* ---------- Security (custom user-chosen password; no hardcoded fallback) ---------- */
const BGSec = window.BGSec || {};
const MIN_PASSCODE_LEN = BGSec.MIN_PASSCODE_LEN || 4;
const LEGACY_LOCK_KEYS = BGSec.LEGACY_LOCK_KEYS || ['PASSCODE', 'bg_passcode', 'bg_lock_passcode', 'bg_founder_passcode', 'bg_custom_passcode', 'bg_security_v2_ready'];
function isValidPassword(p) { return (BGSec.isValidPassword || ((x) => typeof x === 'string' && x.length >= MIN_PASSCODE_LEN))(p); }
function passwordsMatch(a, b) { return (BGSec.passwordsMatch || ((x, y) => x === y))(a, b); }
function isSecurityV2Ready(v) { return (BGSec.isSecurityV2Ready || ((x) => x === true || x === 1 || x === '1' || x === 'true'))(v); }

function rawGet(k) { try { return localStorage.getItem(k); } catch { return null; } }
function rawSet(k, v) { try { localStorage.setItem(k, v); } catch { /* ignore */ } }
function rawRemove(k) { try { localStorage.removeItem(k); } catch { /* ignore */ } }
function getPasscode() { return rawGet(K.customPasscode) || ''; }
function hasSecurityV2() { return isSecurityV2Ready(rawGet(K.securityV2Ready)); }
function isSetup() { return hasSecurityV2() && getPasscode().length >= MIN_PASSCODE_LEN; }
function clearLegacyLockKeys() { for (const key of LEGACY_LOCK_KEYS) rawRemove(key); }

/* Crisp 1.5px monochrome inline SVG icons (zero-emoji policy). */
function icon(name) {
  const P = {
    home: '<path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/>',
    copilot: '<rect x="4" y="7" width="16" height="12" rx="2"/><path d="M12 3v4"/><circle cx="9" cy="13" r="1"/><circle cx="15" cy="13" r="1"/>',
    agents: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>',
    flows: '<rect x="3" y="4" width="7" height="6" rx="1"/><rect x="14" y="14" width="7" height="6" rx="1"/><path d="M10 7h4a3 3 0 0 1 3 3v4"/>',
    kanban: '<rect x="3" y="4" width="5" height="16" rx="1"/><rect x="10" y="4" width="5" height="10" rx="1"/><rect x="17" y="4" width="4" height="13" rx="1"/>',
    finance: '<path d="M3 7h18M3 12h18M3 17h18"/>',
    monitor: '<rect x="3" y="4" width="18" height="14" rx="2"/><path d="M8 21h8M12 18v3"/>',
    security: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6l8-3Z"/>',
    tools: '<path d="M14 7l3 3-8 8-3-3 8-8Z"/><path d="M4 20l3-3"/>',
    growth: '<path d="M3 17l6-6 4 4 8-9"/><path d="M21 6v5h-5"/>',
    legal: '<path d="M12 3v18M5 7h14M7 7l-3 6h6l-3-6ZM17 7l-3 6h6l-3-6Z"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>',
    check: '<path d="M5 12l5 5L20 7"/>',
    circle: '<circle cx="12" cy="12" r="8"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  };
  return `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[name] || P.circle}</svg>`;
}

const MODULES = [
  ['home', 'home', 'الرئيسية / Home'],
  ['copilot', 'copilot', 'AI Co-Pilot'],
  ['agents', 'agents', '101-Agent Matrix'],
  ['flows', 'flows', 'n8n Visual Flows'],
  ['kanban', 'kanban', 'Co-Founder Kanban'],
  ['finance', 'finance', '50/30/20 Finance & Salary'],
  ['monitor', 'monitor', 'Live Site Monitor'],
  ['security', 'security', 'White-Hat Security Vault'],
  ['tools', 'tools', 'Developer Toolbox'],
  ['growth', 'growth', 'Growth Studio'],
  ['legal', 'legal', 'Legal Vault'],
  ['settings', 'settings', 'System Settings'],
];

const TIERS = [
  ['Tier 1', 'Core Product & Engineering', 100], ['Tier 2', 'White-Hat Security', 95],
  ['Tier 3', 'Executive Strategy', 90], ['Tier 4', 'Revenue & Sales', 85],
  ['Tier 5', 'Growth & Marketing', 80], ['Tier 6', 'Finance & Unit Economics', 75],
  ['Tier 7', 'Legal & Compliance', 70], ['Tier 8', 'Customer Success', 65],
  ['Tier 9', 'Data Science & BI', 60], ['Tier 10', 'People & Ops', 50],
];

function sanitize(s) { return String(s == null ? '' : s).replace(/<[^>]*>/g, '').replace(/\b(?:javascript|vbscript|data|file|blob)\s*:/gi, '').replace(/[\u0000-\u001F\u007F-\u009F]/g, ' ').trim().slice(0, 4000); }
function esc(s) { return sanitize(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
function load(k, fb) { try { const v = localStorage.getItem(k); if (v == null) return fb; try { return JSON.parse(v); } catch { return v; } } catch { return fb; } }
function save(k, v) { try { localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v)); } catch { /* ignore */ } }
function money(n) { return Number.isFinite(n) ? n.toLocaleString(undefined, { maximumFractionDigits: 2 }) : '0'; }
function $(id) { return document.getElementById(id); }

let active = 'home';
let locked = true;
let founder = load(K.founder, 'Founder 01 — CEO');
let agentFilter = load(K.filter, '');
let layoutFlip = load(K.layout, 'ltr') === 'flipped' ? 'flipped' : 'ltr';

/* ---------- Onboarding / lock ---------- */
function showOnboarding() {
  $('onboarding').classList.remove('hidden');
  $('lock').classList.add('hidden');
  $('app').classList.add('hidden');
}
function unlockApp() {
  locked = false;
  $('onboarding').classList.add('hidden');
  $('lock').classList.add('hidden');
  $('app').classList.remove('hidden');
  render();
}
function lockApp() {
  if (!isSetup()) return; // never lock a user who hasn't finished first-launch setup
  locked = true;
  $('lock').classList.remove('hidden');
  $('app').classList.add('hidden');
  $('lock-pass').value = '';
  $('lock-pass').type = 'password';
  $('lock-err').textContent = '';
}
function tryUnlock() {
  if (!passwordsMatch($('lock-pass').value, getPasscode())) { $('lock-err').textContent = 'Invalid passcode.'; return; }
  founder = $('founder-switch').value || founder;
  save(K.founder, founder);
  unlockApp();
}

function onboardingSetup() {
  const name = sanitize($('onboard-name').value);
  const pw = $('onboard-pass').value;
  const pw2 = $('onboard-pass2').value;
  const err = $('onboard-err');
  if (!name) { err.textContent = 'Please enter your name.'; return; }
  if (!isValidPassword(pw)) { err.textContent = `Password must be at least ${MIN_PASSCODE_LEN} characters.`; return; }
  if (!passwordsMatch(pw, pw2)) { err.textContent = 'Passwords do not match.'; return; }
  save(K.username, name);
  rawSet(K.customPasscode, pw);
  rawSet(K.securityV2Ready, 'true');
  $('onboarding').classList.add('hidden');
  $('founder-switch').value = founder;
  unlockApp();
  chatAdd('Ghost', `يلا يا بطل ${name}، إحنا ورانا شغل طويل!`);
}

function resetSetup() {
  clearLegacyLockKeys();
  rawRemove(K.username);
  locked = true;
  $('lock').classList.add('hidden');
  $('app').classList.add('hidden');
  showOnboarding();
}

function changePassword() {
  const cur = $('sec-current').value;
  const nw = $('sec-new').value;
  const nw2 = $('sec-new2').value;
  const err = $('sec-err');
  if (!passwordsMatch(cur, getPasscode())) { err.textContent = 'Current password is incorrect.'; return; }
  if (!isValidPassword(nw)) { err.textContent = `New password must be at least ${MIN_PASSCODE_LEN} characters.`; return; }
  if (!passwordsMatch(nw, nw2)) { err.textContent = 'New passwords do not match.'; return; }
  rawSet(K.customPasscode, nw);
  rawSet(K.securityV2Ready, 'true');
  err.textContent = 'Password changed.';
  $('sec-current').value = ''; $('sec-new').value = ''; $('sec-new2').value = '';
}

function toggleEye(btn) {
  const input = $(btn.getAttribute('data-eye'));
  if (!input) return;
  const show = input.type === 'password';
  input.type = show ? 'text' : 'password';
  btn.innerHTML = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><use href="#i-${show ? 'eye-off' : 'eye'}"/></svg>`;
  btn.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
}

function wireEyes(root) {
  (root || document).querySelectorAll('[data-eye]').forEach(b => { b.onclick = () => toggleEye(b); });
}

/* ---------- Data ---------- */
function getNotes() { return load(K.notes, ''); }
function setNotes(v) { save(K.notes, sanitize(v)); }
function getTasks() { return load(K.tasks, []); }
function setTasks(t) { save(K.tasks, t); }
function getFlows() { return load(K.flows, [{ id: 'f1', name: 'Daily Security Audit → Telegram', enabled: true, trigger: 'Daily 9AM', ai: 'Audit headers + deps', action: 'Telegram Alert', webhook: '' }]); }
function setFlows(f) { save(K.flows, f); }
function getKanban() { return load(K.kanban, { backlog: [{ title: 'Verify build', priority: 'P0' }], inprogress: [], shipped: [] }); }
function setKanban(k) { save(K.kanban, k); }
function getCalc() { return load(K.calc, { subs: 100, price: 99, costs: 2000, rate: 50, target: 5000 }); }
function setCalc(c) { save(K.calc, c); }

/* ---------- Render ---------- */
function renderSidebar() {
  $('sidebar').innerHTML = MODULES.map(([id, ic, label]) =>
    `<button class="navitem ${active === id ? 'active' : ''}" data-nav="${id}">${icon(ic)}<span>${esc(label)}</span></button>`).join('');
  $('sidebar').querySelectorAll('[data-nav]').forEach(b => b.onclick = () => navigate(b.getAttribute('data-nav')));
}
function navigate(id) { active = id; render(); }
function render() {
  $('motivation').textContent = `يلا يا بطل ${sanitize(load(K.username, '')) || '—'}، إحنا ورانا شغل طويل!`;
  $('founder-badge').textContent = founder;
  renderSidebar();
  $('content').innerHTML = renderModule(active);
  bindContent();
  applyLayout();
}

/* Instant Right/Left layout flip: swap sidebar + chatbot; persist. */
function applyLayout() {
  const el = $('layout');
  if (!el) return;
  el.classList.toggle('flip', layoutFlip === 'flipped');
}
function toggleLayout() {
  layoutFlip = layoutFlip === 'flipped' ? 'ltr' : 'flipped';
  save(K.layout, layoutFlip);
  applyLayout();
  flashFeedback();
  beep();
}

function renderModule(id) {
  if (id === 'home') return homeView();
  if (id === 'copilot') return `<div class="section"><h2>AI Co-Pilot</h2><p class="tiny">Use the right chatbot. Offline commands + optional live LLM (OpenRouter/FreeLLMAPI) endpoint configured in Settings.</p><p class="tiny">Live HQ: <a href="https://black-ghost.vercel.app/hq" data-ext="1">https://black-ghost.vercel.app/hq</a></p></div>`;
  if (id === 'agents') return agentsView();
  if (id === 'flows') return flowsView();
  if (id === 'kanban') return kanbanView();
  if (id === 'finance') return financeView();
  if (id === 'monitor') return `<div class="section"><h2>Live Site Monitor</h2><p class="tiny">https://black-ghost.vercel.app</p><p class="tiny">Sentinel: https://black-ghost.vercel.app/api/sentinel</p><button id="ping" class="ghost">Check now</button><div id="mon" class="log"></div></div>`;
  if (id === 'security') return `<div class="section"><h2>White-Hat Security Vault</h2><ul class="tiny"><li>XSS sanitization</li><li>X-Frame-Options DENY</li><li>X-Content-Type-Options nosniff</li><li>Referrer-Policy</li><li>Permissions-Policy</li><li>no secrets in client</li><li>Vault lock + Ctrl+L</li></ul></div>`;
  if (id === 'tools') return `<div class="section"><h2>Developer Toolbox</h2><p class="tiny">npm run build · npm run typecheck · npm run lint · git status · vercel deploy · skillspector --no-llm</p></div>`;
  if (id === 'growth') return `<div class="section"><h2>Growth Studio</h2><p class="tiny">SEO, JSON-LD, sitemap, robots, viral clips, CRO, attribution. (View only.)</p></div>`;
  if (id === 'legal') return `<div class="section"><h2>Legal Vault</h2><p class="tiny">ToS, privacy, IP, equity, AI safety. (View only.)</p></div>`;
  if (id === 'settings') return settingsView();
  return homeView();
}

function homeView() {
  const tasks = getTasks();
  const done = tasks.filter(t => t.done).length;
  const pct = tasks.length ? Math.round(done / tasks.length * 100) : 0;
  const taskList = tasks.map((t, i) => `<div class="task ${t.done ? 'done' : ''}"><span class="check">${icon(t.done ? 'check' : 'circle')}</span><span class="t">${esc(t.title)}</span><span class="tiny">${t.done ? 'صح' : 'خطأ'}</span><button data-del="${i}" class="ghost" aria-label="delete">${icon('x')}</button></div>`).join('');
  return `
  <div class="section">
    <h2>الملاحظات والمهام اليومية (Daily Notes & Tasks)</h2>
    <label class="tiny">Auto-Saving Scratchpad</label>
    <textarea id="notes" class="notes" placeholder="ملاحظات اليوم...">${esc(getNotes())}</textarea>
  </div>
  <div class="section">
    <h2>Daily To-Do <span class="tiny">${done}/${tasks.length} · ${pct}%</span></h2>
    <div class="progress"><i style="width:${pct}%"></i></div>
    <form id="task-form"><input id="task-input" placeholder="مهمة جديدة..." /><button class="primary" type="submit">Add</button></form>
    <div id="tasks">${taskList || '<p class="tiny">لا توجد مهام.</p>'}</div>
  </div>
  <div class="section"><h2>Quick Launch</h2><div class="grid">${MODULES.slice(1,7).map(([id,ic,l])=>`<button class="card-task" data-nav="${id}">${icon(ic)}<span>${esc(l)}</span></button>`).join('')}</div></div>`;
}

function agentsView() {
  const f = sanitize(agentFilter).toLowerCase();
  const tiers = TIERS.filter(([n,d]) => !f || (n+d).toLowerCase().includes(f));
  return `<div class="section"><h2>101-Agent Matrix</h2><input id="agent-filter" placeholder="FILTER_AGENTS..." value="${esc(agentFilter)}" />
   <p class="tiny">10 tiers × 10 + Agent #101. (Not listing all 101 here.)</p>
   <div class="grid">${tiers.map(([n,d,p])=>`<div class="stat"><div class="label">${esc(n)} · ${p}%</div><div class="value" style="font-size:14px">${esc(d)}</div></div>`).join('')}</div>
   <div class="stat" style="margin-top:12px"><div class="label">#101</div><div class="value">Master AI Orchestrator</div></div></div>`;
}

function flowsView() {
  const flows = getFlows();
  return `<div class="section"><h2>n8n Visual Flows</h2>
   <button id="add-flow" class="ghost">+ Trigger → AI → Action</button>
   <div id="flows">${flows.map((fl, i) => `
    <div class="section" style="margin-top:12px">
      <div class="row"><input data-fl-name="${i}" value="${esc(fl.name)}" /><label class="switch"><input type="checkbox" data-fl-on="${i}" ${fl.enabled ? 'checked' : ''}> ON/OFF</label></div>
      <div class="flow"><div class="node"><div class="type">Trigger</div><div>${esc(fl.trigger)}</div></div><div class="arrow">→</div><div class="node"><div class="type">AI Agent</div><div>${esc(fl.ai)}</div></div><div class="arrow">→</div><div class="node"><div class="type">Action/Webhook</div><div>${esc(fl.action)}</div><input data-fl-hook="${i}" placeholder="http://localhost:5678/webhook/..." value="${esc(fl.webhook)}" style="margin-top:6px" /></div></div>
      <button class="primary" data-run="${i}" style="width:auto">Run test</button>
      <div class="log" id="log-${i}"></div>
    </div>`).join('')}</div></div>`;
}

function kanbanView() {
  const k = getKanban();
  const col = (key, title, items) => `<div class="col"><h3>${title}</h3>${items.map((t, i) => `<div class="card-task">${esc(t.title)}<span class="tiny"> · ${esc(t.priority || 'P2')}</span><div><button class="ghost" data-kmove="${key}:${i}:inprogress">→in</button><button class="ghost" data-kmove="${key}:${i}:shipped">→shipped</button><button class="ghost" data-kmove="${key}:${i}:backlog">→backlog</button></div></div>`).join('')}</div>`;
  return `<div class="section"><h2>Co-Founder Kanban</h2><div class="kanban">${col('backlog','Backlog',k.backlog)}${col('inprogress','In Progress',k.inprogress)}${col('shipped','Shipped Live',k.shipped)}</div></div>`;
}

function financeView() {
  const c = getCalc();
  const subs = Math.max(0, +c.subs || 0), price = Math.max(0, +c.price || 0), costs = Math.max(0, +c.costs || 0), rate = +c.rate > 0 ? +c.rate : 50, target = Math.max(0, +c.target || 0);
  const gross = subs * price, net = Math.max(0, gross - costs), ops = net * 0.5, pool = net * 0.3, reserve = net * 0.2, per = pool / 2, perEgp = per * rate, poolEgp = pool * rate;
  const neededSubs = price > 0 ? Math.ceil(((target * 2) / 0.3 + costs) / price) : 0;
  const num = (k, label, val, step) => `<label class="tiny">${label}<input data-calc="${k}" type="number" step="${step || 1}" value="${val}" /></label>`;
  return `<div class="section"><h2>50/30/20 Finance & Salary · USD + EGP</h2>
   <div class="grid">${num('subs','Subscribers',c.subs)}${num('price','Avg price $',c.price)}${num('costs','API+Cloud costs $',c.costs,50)}${num('rate','EGP/USD',c.rate,0.5)}${num('target','Target $/founder',c.target,100)}</div>
   <div class="grid" style="margin-top:14px">
    <div class="stat"><div class="label">Gross</div><div class="value">$${money(gross)}</div></div>
    <div class="stat"><div class="label">Net</div><div class="value">$${money(net)}</div></div>
    <div class="stat"><div class="label">50% Ops</div><div class="value">$${money(ops)}</div></div>
    <div class="stat"><div class="label">30% Founders pool</div><div class="value">$${money(pool)} / EGP ${money(poolEgp)}</div></div>
    <div class="stat"><div class="label">Per founder USD</div><div class="value">$${money(per)}</div></div>
    <div class="stat"><div class="label">Per founder EGP</div><div class="value">EGP ${money(perEgp)}</div></div>
    <div class="stat"><div class="label">20% Reserve</div><div class="value">$${money(reserve)}</div></div>
    <div class="stat"><div class="label">Subs to target</div><div class="value">${money(neededSubs)}</div></div>
   </div></div>`;
}

function settingsView() {
  return `<div class="section"><h2>System Settings</h2>
   <label class="tiny">User Name</label><input id="set-name" value="${esc(load(K.username,''))}" />
   <label class="tiny" style="margin-top:10px">Founder</label><select id="set-founder"><option ${founder==='Founder 01 — CEO'?'selected':''}>Founder 01 — CEO</option><option ${founder==='Founder 02 — CTO'?'selected':''}>Founder 02 — CTO</option></select>
   <label class="tiny" style="margin-top:10px">n8n webhook base</label><input id="set-n8n" placeholder="http://localhost:5678/webhook/..." />
   <label class="tiny" style="margin-top:10px">OpenRouter / FreeLLMAPI baseURL</label><input id="set-llm" placeholder="http://127.0.0.1:3001/v1" />
   <label class="tiny" style="margin-top:10px">Live production</label><input value="https://black-ghost.vercel.app" readonly />
   <button id="save-settings" class="primary" style="width:auto">Save</button>
   <p class="tiny">Password protected · Ctrl+L lock · https://vercel.app is NOT this app.</p></div>
  <div class="section"><h2>Security Settings (Change Password)</h2>
   <label class="tiny">Current password</label><div class="pw"><input id="sec-current" type="password" /><button type="button" class="eye" data-eye="sec-current" aria-label="Show/Hide"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><use href="#i-eye"/></svg></button></div>
   <label class="tiny" style="margin-top:10px">New password (min ${MIN_PASSCODE_LEN})</label><div class="pw"><input id="sec-new" type="password" minlength="${MIN_PASSCODE_LEN}" /><button type="button" class="eye" data-eye="sec-new" aria-label="Show/Hide"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><use href="#i-eye"/></svg></button></div>
   <label class="tiny" style="margin-top:10px">Confirm new password</label><div class="pw"><input id="sec-new2" type="password" minlength="${MIN_PASSCODE_LEN}" /><button type="button" class="eye" data-eye="sec-new2" aria-label="Show/Hide"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><use href="#i-eye"/></svg></button></div>
   <button id="sec-save" class="primary" style="width:auto">Change password</button><div id="sec-err" class="err"></div></div>`;
}

/* ---------- Bind ---------- */
function bindContent() {
  const notes = $('notes'); if (notes) notes.oninput = () => setNotes(notes.value);
  const tf = $('task-form'); if (tf) tf.onsubmit = (e) => { e.preventDefault(); addTask($('task-input').value); };
  document.querySelectorAll('[data-del]').forEach(b => b.onclick = () => { const t = getTasks(); t.splice(+b.getAttribute('data-del'), 1); setTasks(t); render(); });
  document.querySelectorAll('.task .check').forEach(c => c.onclick = () => { const idx = [...c.parentElement.parentElement.children].indexOf(c.parentElement); toggleTask(idx); });
  document.querySelectorAll('#tasks .task').forEach((row, i) => { row.querySelector('.t').onclick = () => toggleTask(i); });
  document.querySelectorAll('[data-nav]').forEach(b => b.onclick = () => navigate(b.getAttribute('data-nav')));
  const af = $('agent-filter'); if (af) af.oninput = () => { agentFilter = af.value; save(K.filter, sanitize(agentFilter)); render(); };
  const addFlow = $('add-flow'); if (addFlow) addFlow.onclick = () => { const f = getFlows(); f.push({ id: 'f' + Date.now(), name: 'New flow', enabled: true, trigger: 'Manual', ai: 'AI Agent', action: 'Webhook', webhook: '' }); setFlows(f); render(); };
  document.querySelectorAll('[data-fl-name]').forEach(el => el.onchange = () => { const f = getFlows(); f[+el.getAttribute('data-fl-name')].name = sanitize(el.value); setFlows(f); });
  document.querySelectorAll('[data-fl-on]').forEach(el => el.onchange = () => { const f = getFlows(); f[+el.getAttribute('data-fl-on')].enabled = el.checked; setFlows(f); });
  document.querySelectorAll('[data-fl-hook]').forEach(el => el.onchange = () => { const f = getFlows(); f[+el.getAttribute('data-fl-hook')].webhook = sanitize(el.value); setFlows(f); });
  document.querySelectorAll('[data-run]').forEach(b => b.onclick = () => runFlow(+b.getAttribute('data-run')));
  document.querySelectorAll('[data-kmove]').forEach(b => b.onclick = () => { const [from, i, to] = b.getAttribute('data-kmove').split(':'); const k = getKanban(); const item = k[from].splice(+i, 1)[0]; k[to].push(item); setKanban(k); render(); });
  document.querySelectorAll('[data-calc]').forEach(el => el.oninput = () => { const c = getCalc(); c[el.getAttribute('data-calc')] = +el.value || 0; setCalc(c); render(); });
  const ping = $('ping'); if (ping) ping.onclick = pingSite;
  const ss = $('save-settings'); if (ss) ss.onclick = () => { save(K.username, sanitize($('set-name').value)); founder = $('set-founder').value; save(K.founder, founder); render(); };
  document.querySelectorAll('[data-ext]').forEach(a => a.onclick = (e) => { e.preventDefault(); window.blackGhostHQ && window.blackGhostHQ.openExternal(a.href); });
  const secSave = $('sec-save'); if (secSave) secSave.onclick = changePassword;
  wireEyes(document);
}

/* ---------- Actions ---------- */
function addTask(title) { const t = sanitize(title); if (!t) return; const tasks = getTasks(); tasks.push({ title: t, done: false }); setTasks(tasks); render(); }
function toggleTask(i) { const tasks = getTasks(); if (tasks[i]) { tasks[i].done = !tasks[i].done; setTasks(tasks); render(); } }
function checkTask(query) { const tasks = getTasks(); const q = sanitize(query).toLowerCase(); const t = tasks.find(t => t.title.toLowerCase().includes(q)); if (t) t.done = true; setTasks(tasks); render(); }

async function runFlow(i) {
  const flows = getFlows(); const fl = flows[i]; if (!fl) return;
  const log = $('log-' + i); const lines = [];
  const push = (s) => { lines.push(`<div class="ok">${icon('check')} ${esc(s)}</div>`); if (log) log.innerHTML = lines.join(''); };
  push('1. Trigger'); await wait(150);
  push('2. AI Agent synthesis'); await wait(200);
  push('3. Action dispatched');
  if (fl.enabled && fl.webhook && /^https?:\/\//.test(fl.webhook)) {
    try { await fetch(fl.webhook, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ source: 'black-ghost-flow', name: fl.name }) }); push('4. n8n webhook OK'); }
    catch { push('4. n8n webhook FAILED (not fatal)'); }
  } else { push('4. webhook skipped'); }
}
function wait(ms) { return new Promise(r => setTimeout(r, ms)); }

async function pingSite() {
  const mon = $('mon'); if (mon) mon.textContent = 'Checking...';
  try {
    const r = await fetch(window.blackGhostHQ.sentinelUrl, { cache: 'no-store' });
    const j = await r.json();
    mon.textContent = `HTTP ${r.status} · ok=${j.ok} · uptime=${j.httpStatus} · missing=${(j.missingSecurityHeaders || []).join(',') || 'none'}`;
  } catch { mon.textContent = 'Sentinel unreachable.'; }
}

/* ---------- Chatbot ---------- */
function chatAdd(role, text, badge) {
  const log = $('chat-log'); const div = document.createElement('div'); div.className = 'msg';
  div.innerHTML = `<b>${esc(role)}</b> ${esc(text)}${badge ? `<div class="badge-cmd">${esc(badge)}</div>` : ''}`;
  log.appendChild(div); log.scrollTop = log.scrollHeight;
}
function runCommand(raw) {
  let cmd = sanitize(raw); let action = null; let arg = '';
  try { const j = JSON.parse(raw); action = String(j.action || j.command || '').toUpperCase(); arg = sanitize(j.arg || j.value || j.title || j.task || j.name || j.module || j.query || ''); }
  catch {
    const m = cmd.match(/^(NAVIGATE|ADD_DAILY_TASK|CHECK_TASK|ADD_NOTE|RUN_WORKFLOW|SET_CALC|FILTER_AGENTS|LOCK_APP)\b\s*(.*)$/i);
    if (m) { action = m[1].toUpperCase(); arg = sanitize(m[2]); }
    else if (/افتح|open/i.test(cmd)) { action = 'NAVIGATE'; arg = mapNav(cmd); }
    else if (/ضيف مهمة|أضف مهمة|add task/i.test(cmd)) { action = 'ADD_DAILY_TASK'; arg = cmd.replace(/ضيف مهمة|أضف مهمة|add task/ig, '').trim(); }
    else if (/تم|خلصت|check/i.test(cmd)) { action = 'CHECK_TASK'; arg = cmd; }
    else if (/قفل|lock/i.test(cmd)) { action = 'LOCK_APP'; }
    else if (/شغّل|run workflow|run flow/i.test(cmd)) { action = 'RUN_WORKFLOW'; }
    else if (/ابحث|filter agents/i.test(cmd)) { action = 'FILTER_AGENTS'; arg = cmd.replace(/ابحث|filter agents/ig, '').trim(); }
    else action = null;
  }
  if (!action) { chatAdd('Ghost', 'أمر غير معروف. جرّب NAVIGATE home / ADD_DAILY_TASK ... / CHECK_TASK ... / ADD_NOTE ... / RUN_WORKFLOW / SET_CALC ... / FILTER_AGENTS ... / LOCK_APP', 'no-op'); return; }
  let badge = action;
  switch (action) {
    case 'NAVIGATE': navigate(mapNav(arg || 'home')); break;
    case 'ADD_DAILY_TASK': addTask(arg || 'مهمة'); break;
    case 'CHECK_TASK': checkTask(arg); break;
    case 'ADD_NOTE': setNotes((getNotes() ? getNotes() + '\n' : '') + arg); if (active === 'home') render(); break;
    case 'RUN_WORKFLOW': runFlow(0); break;
    case 'SET_CALC': { const c = getCalc(); const [k, v] = arg.split(/[=:\s]+/); if (k && k in c) { c[k] = +v || 0; setCalc(c); } navigate('finance'); break; }
    case 'FILTER_AGENTS': agentFilter = arg; save(K.filter, arg); navigate('agents'); break;
    case 'LOCK_APP': lockApp(); break;
    default: badge = 'no-op';
  }
  chatAdd('You', raw, badge);
  flashFeedback();
  beep();
}

/* Interactive sound + visual feedback */
let audioCtx = null;
function beep() {
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    audioCtx = audioCtx || new AC();
    const o = audioCtx.createOscillator(); const g = audioCtx.createGain();
    o.frequency.value = 880; g.gain.value = 0.02;
    o.connect(g); g.connect(audioCtx.destination);
    o.start(); o.stop(audioCtx.currentTime + 0.08);
  } catch { /* ignore */ }
}
function flashFeedback() {
  const el = $('app'); if (!el) return;
  el.classList.add('flash'); setTimeout(() => el.classList.remove('flash'), 180);
}

/* Live telemetry: clock + site ping */
const PING_URL = 'https://black-ghost.vercel.app';
function startClock() { const t = () => { const el = $('clock'); if (el) el.textContent = new Date().toLocaleTimeString(); }; t(); setInterval(t, 1000); }
async function pingOnce() {
  const el = $('ping-status'); if (!el) return;
  try { const r = await fetch(PING_URL + '/api/sentinel', { cache: 'no-store' }); await r.json().catch(() => ({})); el.textContent = `site ${r.ok ? 'up' : 'down'} ${r.status}`; }
  catch { el.textContent = 'site down'; }
}
function startPing() { pingOnce(); setInterval(pingOnce, 15000); }
function mapNav(s) { s = sanitize(s).toLowerCase(); const map = { home:'home', studio:'copilot', copilot:'copilot', agents:'agents', '101':'agents', flows:'flows', n8n:'flows', kanban:'kanban', finance:'finance', monitor:'monitor', security:'security', tools:'tools', growth:'growth', legal:'legal', settings:'settings' }; return map[s] || (MODULES.find(m => m[0]===s || m[2].toLowerCase().includes(s))?.[0] ?? 'home'); }

/* ---------- Init ---------- */
function init() {
  $('onboard-start').onclick = onboardingSetup;
  const resetBtn = $('reset-setup'); if (resetBtn) resetBtn.onclick = resetSetup;
  wireEyes(document);
  $('lock-unlock').onclick = tryUnlock;
  $('lock-pass').addEventListener('keydown', e => { if (e.key === 'Enter') tryUnlock(); });
  $('btn-lock').onclick = lockApp;
  const flipBtn = $('btn-flip'); if (flipBtn) flipBtn.onclick = toggleLayout;
  $('founder-switch').value = founder;
  document.querySelectorAll('.chat-quick [data-cmd]').forEach(b => b.onclick = () => runCommand(b.getAttribute('data-cmd')));
  $('chat-form').onsubmit = (e) => { e.preventDefault(); const v = $('chat-input').value; if (!v.trim()) return; runCommand(v); $('chat-input').value = ''; };
  document.addEventListener('keydown', e => {
    if (e.ctrlKey && (e.key || '').toLowerCase() === 'l') { e.preventDefault(); lockApp(); }
    if (e.ctrlKey && (e.key || '').toLowerCase() === 'b') { e.preventDefault(); toggleLayout(); }
  });
  if (window.blackGhostHQ && window.blackGhostHQ.onVaultLock) window.blackGhostHQ.onVaultLock(() => lockApp());

  chatAdd('Ghost', 'Full-Control AI Chatbot جاهز. أوامر: NAVIGATE, ADD_DAILY_TASK, CHECK_TASK, ADD_NOTE, RUN_WORKFLOW, SET_CALC, FILTER_AGENTS, LOCK_APP.');

  if (!isSetup()) { clearLegacyLockKeys(); showOnboarding(); }
  else { locked = true; lockApp(); }

  startClock();
  startPing();
  applyLayout();
}

document.addEventListener('DOMContentLoaded', init);
