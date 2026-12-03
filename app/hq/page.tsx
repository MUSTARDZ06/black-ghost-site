"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { AGENTS_101, TIERS } from "@/lib/agents101";
import { safeJsonArray, sanitizeText } from "@/lib/sanitize";

const PASSCODE = "كلمة_السر_الجديدة";
const SESSION_KEY = "bg_founders_unlocked";
const FOUNDER_KEY = "bg_founder";
const KANBAN_KEY = "bg_hq_kanban";
const MAX_ATTEMPTS = 5;
const COOLDOWN_MS = 30000;

type Founder = "Founder 01 — CEO / Product" | "Founder 02 — CTO / Engineering";

type Priority = "P0 Critical" | "P1 High" | "P2 Normal";
type Assignee = "Founder 1" | "Founder 2" | "AI Agents";
type Column = "backlog" | "in-progress" | "shipped";

interface KanbanTask {
  id: string;
  title: string;
  priority: Priority;
  assignee: Assignee;
  column: Column;
  createdAt: string;
}

const COLUMN_LABELS: Record<Column, string> = {
  backlog: "Backlog / To Do",
  "in-progress": "In Progress",
  shipped: "Shipped Live",
};

const SEED_TASKS: KanbanTask[] = [
  { id: "seed-1", title: "P0: Verify npm run build exits 0", priority: "P0 Critical", assignee: "Founder 2", column: "backlog", createdAt: new Date(0).toISOString() },
  { id: "seed-2", title: "P0: Confirm security headers + /hq noindex", priority: "P0 Critical", assignee: "AI Agents", column: "backlog", createdAt: new Date(0).toISOString() },
  { id: "seed-3", title: "P1: Sync AGENTS.md 101-agent constitution", priority: "P1 High", assignee: "Founder 1", column: "backlog", createdAt: new Date(0).toISOString() },
  { id: "seed-4", title: "P1: Verify hero -> /studio pipeline + credit economy", priority: "P1 High", assignee: "Founder 2", column: "backlog", createdAt: new Date(0).toISOString() },
  { id: "seed-5", title: "P1: GitHub sync + Vercel production redeploy", priority: "P1 High", assignee: "Founder 2", column: "in-progress", createdAt: new Date(0).toISOString() },
  { id: "seed-6", title: "P2: 50/30/20 profit-share salary modeling", priority: "P2 Normal", assignee: "Founder 1", column: "in-progress", createdAt: new Date(0).toISOString() },
];

function money(n: number): string {
  if (!Number.isFinite(n)) return "0";
  return n.toLocaleString(undefined, { maximumFractionDigits: 2, minimumFractionDigits: 0 });
}

export default function HqPage() {
  const [unlocked, setUnlocked] = useState(false);
  const [passcode, setPasscode] = useState("");
  const [founder, setFounder] = useState<Founder>("Founder 01 — CEO / Product");
  const [error, setError] = useState("");
  const [attempts, setAttempts] = useState(0);
  const [lockedUntil, setLockedUntil] = useState(0);
  const [hydrated, setHydrated] = useState(false);

  // hydration-safe restore
  useEffect(() => {
    try {
      const sessionUnlocked = window.sessionStorage.getItem(SESSION_KEY) === "1";
      setUnlocked(sessionUnlocked);
      const savedFounder = window.sessionStorage.getItem(FOUNDER_KEY) as Founder | null;
      if (savedFounder === "Founder 01 — CEO / Product" || savedFounder === "Founder 02 — CTO / Engineering") setFounder(savedFounder);
    } catch {
      /* ignore */
    }
    setHydrated(true);
  }, []);

  const tryUnlock = useCallback(() => {
    const now = Date.now();
    if (lockedUntil > now) {
      setError(`Too many attempts. Try again in ${Math.ceil((lockedUntil - now) / 1000)}s.`);
      return;
    }
    if (sanitizeText(passcode, 200) === PASSCODE) {
      setUnlocked(true);
      setError("");
      setAttempts(0);
      try {
        window.sessionStorage.setItem(SESSION_KEY, "1");
        window.sessionStorage.setItem(FOUNDER_KEY, founder);
      } catch { /* ignore */ }
    } else {
      const next = attempts + 1;
      setAttempts(next);
      if (next >= MAX_ATTEMPTS) {
        const until = now + COOLDOWN_MS;
        setLockedUntil(until);
        setAttempts(0);
        setError(`Too many attempts. Locked for ${COOLDOWN_MS / 1000}s.`);
      } else {
        setError(`Invalid passcode. ${MAX_ATTEMPTS - next} attempt(s) left.`);
      }
    }
  }, [passcode, founder, attempts, lockedUntil]);

  const lockVault = useCallback(() => {
    setUnlocked(false);
    setPasscode("");
    setError("");
    try { window.sessionStorage.removeItem(SESSION_KEY); } catch { /* ignore */ }
  }, []);

  if (!hydrated) return null;

  if (!unlocked) {
    const cooling = lockedUntil > Date.now();
    return (
      <div className="flex min-h-screen items-center justify-center px-6">
        <div className="w-full max-w-md rounded-2xl border border-white/[0.12] bg-[#0A0A0A] p-8">
          <p className="text-[11px] uppercase tracking-[0.35em] text-zinc-500">BLACK GHOST // FOUNDERS VAULT</p>
          <h1 className="mt-3 font-display text-2xl">Private Command Center</h1>
          <p className="mt-3 text-sm text-zinc-400">Enter the founder passcode. Public visitors never see this.</p>

          <label className="mt-6 block text-xs uppercase tracking-widest text-zinc-500">Co-Founder</label>
          <select
            value={founder}
            onChange={(e) => setFounder(e.target.value as Founder)}
            className="mt-2 w-full rounded-lg border border-white/[0.12] bg-[#050505] px-3 py-2 text-sm text-white"
          >
            <option value="Founder 01 — CEO / Product">Founder 01 — CEO / Product</option>
            <option value="Founder 02 — CTO / Engineering">Founder 02 — CTO / Engineering</option>
          </select>

          <label className="mt-4 block text-xs uppercase tracking-widest text-zinc-500">Founder Passcode</label>
          <input
            type="password"
            value={passcode}
            onChange={(e) => setPasscode(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter") tryUnlock(); }}
            placeholder="••••••••••••"
            autoComplete="off"
            disabled={cooling}
            className="mt-2 w-full rounded-lg border border-white/[0.12] bg-[#050505] px-3 py-2 text-sm text-white disabled:opacity-50"
          />
          {error ? <p className="mt-3 text-sm text-zinc-300">{error}</p> : null}
          <button
            type="button"
            onClick={tryUnlock}
            disabled={cooling}
            className="mt-6 w-full rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-black hover:opacity-90 disabled:opacity-50"
          >
            Unlock Vault
          </button>
          <p className="mt-4 text-[11px] text-zinc-600">Client-side gate. Not server-enforced auth. Hidden + noindex.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-5 py-8 sm:px-8">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.12] pb-5">
        <div>
          <p className="text-[11px] uppercase tracking-[0.35em] text-zinc-500">BLACK GHOST // FOUNDERS VAULT</p>
          <h1 className="mt-1 font-display text-2xl">Private Founders Command Center</h1>
          <p className="mt-1 text-xs text-zinc-500">{founder} · hidden · noindex · not publicly linked</p>
        </div>
        <button type="button" onClick={lockVault} className="rounded-full border border-white/20 px-5 py-2 text-sm hover:bg-white/10">Lock Vault</button>
      </header>

      <p className="mt-4 text-xs text-zinc-600">Client-side sessionStorage gate (passcode كلمة_السر_الجديدة). No server-enforced admin auth; do not rely on this as the sole security boundary.</p>

      <AgentConsole />
      <ProfitCalculator />
      <Kanban />
    </div>
  );
}

/* ---------------- Module 3.2: 10-Tier 101-Agent Console ---------------- */
function AgentConsole() {
  const [selectedIds, setSelectedIds] = useState<number[]>([1, 2, 3, 10, 11, 16, 101]);
  const [objective, setObjective] = useState("");
  const [copied, setCopied] = useState(false);
  const [expandedTier, setExpandedTier] = useState<number | null>(1);

  const toggleAgent = useCallback((id: number) => {
    setSelectedIds((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]));
  }, []);

  const toggleTier = useCallback((tier: number, on: boolean) => {
    const ids = AGENTS_101.filter((a) => a.tier === tier).map((a) => a.id);
    setSelectedIds((cur) => {
      const without = cur.filter((id) => !ids.includes(id));
      return on ? [...without, ...ids] : without;
    });
  }, []);

  const selectedAgents = useMemo(() => AGENTS_101.filter((a) => selectedIds.includes(a.id)), [selectedIds]);
  const activeTiers = useMemo(() => Array.from(new Set(selectedAgents.map((a) => a.tier))).sort((a, b) => a - b), [selectedAgents]);

  const command = useMemo(() => {
    const obj = sanitizeText(objective, 2000) || "(no objective provided)";
    const lines: string[] = [];
    lines.push("# BLACK GHOST — Multi-Agent Execution Command");
    lines.push("");
    lines.push(`**Objective:** ${obj}`);
    lines.push("");
    lines.push(`**Activated Tiers:** ${activeTiers.length ? activeTiers.map((t) => `Tier ${t}`).join(", ") : "(none)"}`);
    lines.push(`**Activated Agents (${selectedAgents.length}):**`);
    for (const agent of selectedAgents) {
      lines.push(`- Agent #${String(agent.id).padStart(3, "0")} ${agent.title} [Tier ${agent.tier}] — ${agent.mandate}`);
    }
    lines.push("");
    lines.push("**Required Deliverables:** unified executive report, zero-error `npm run build`, security/XSS audit, GitHub sync, Vercel production release.");
    lines.push("**Supreme Coordinator:** Agent #101 The Master AI Orchestrator routes + signs off.");
    return lines.join("\n");
  }, [objective, activeTiers, selectedAgents]);

  const copyCommand = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(command);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch { setCopied(false); }
  }, [command]);

  return (
    <section className="mt-8 rounded-2xl border border-white/[0.12] bg-[#0A0A0A] p-6">
      <h2 className="font-display text-xl">10-Tier (101-Agent) Command Console</h2>
      <p className="mt-1 text-xs text-zinc-500">Toggle tiers/agents, set an objective, generate a copy-ready OpenCode command. 100 agents across 10 tiers + Agent #101.</p>

      <div className="mt-4 grid gap-3 lg:grid-cols-2">
        {TIERS.map((tier) => {
          const roster = AGENTS_101.filter((a) => a.tier === tier.tier);
          const allOn = roster.every((a) => selectedIds.includes(a.id));
          const open = expandedTier === tier.tier;
          return (
            <div key={tier.tier} className="rounded-xl border border-white/[0.08] bg-[#050505] p-4">
              <div className="flex items-center justify-between gap-2">
                <button type="button" onClick={() => setExpandedTier(open ? null : tier.tier)} className="text-left text-sm font-semibold">
                  Tier {tier.tier} — {tier.name} <span className="text-zinc-500">({tier.priority}%)</span>
                </button>
                <label className="flex items-center gap-1 text-xs text-zinc-400">
                  <input type="checkbox" checked={allOn} onChange={(e) => toggleTier(tier.tier, e.target.checked)} /> all
                </label>
              </div>
              {open ? (
                <ul className="mt-3 max-h-48 space-y-1 overflow-auto text-xs">
                  {roster.map((agent) => (
                    <li key={agent.id}>
                      <label className="flex items-start gap-2 text-zinc-300">
                        <input type="checkbox" checked={selectedIds.includes(agent.id)} onChange={() => toggleAgent(agent.id)} className="mt-0.5" />
                        <span><span className="text-zinc-500">#{String(agent.id).padStart(3, "0")}</span> {agent.title}</span>
                      </label>
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
          );
        })}
      </div>

      {/* Agent #101 */}
      <div className="mt-3 rounded-xl border border-white/[0.12] bg-[#050505] p-4">
        <label className="flex items-start gap-2 text-sm text-white">
          <input type="checkbox" checked={selectedIds.includes(101)} onChange={() => toggleAgent(101)} className="mt-0.5" />
          <span><span className="text-zinc-500">#101</span> The Master AI Orchestrator (Supreme System Coordinator) <span className="text-zinc-500">[100%]</span></span>
        </label>
      </div>

      <label className="mt-5 block text-xs uppercase tracking-widest text-zinc-500">Business / Engineering Objective</label>
      <textarea
        value={objective}
        onChange={(e) => setObjective(e.target.value)}
        placeholder="e.g. Ship private founders HQ + security hardening, keep build green."
        className="mt-2 h-20 w-full rounded-lg border border-white/[0.12] bg-[#050505] px-3 py-2 text-sm text-white"
      />

      <pre className="mt-4 max-h-72 overflow-auto whitespace-pre-wrap rounded-xl border border-white/[0.08] bg-[#050505] p-4 text-xs text-zinc-300">{command}</pre>
      <button type="button" onClick={copyCommand} className="mt-3 rounded-full bg-white px-5 py-2 text-sm font-semibold text-black hover:opacity-90">
        {copied ? "Copied!" : "Copy Command for OpenCode"}
      </button>
    </section>
  );
}

/* ---------------- Module 3.3: 50/30/20 Profit & Salary Calculator ---------------- */
function ProfitCalculator() {
  const [subscribers, setSubscribers] = useState(100);
  const [avgPrice, setAvgPrice] = useState(99);
  const [monthlyCosts, setMonthlyCosts] = useState(2000);
  const [egpPerUsd, setEgpPerUsd] = useState(50);
  const [targetSalary, setTargetSalary] = useState(5000);

  const calc = useMemo(() => {
    const subs = Math.max(0, subscribers);
    const price = Math.max(0, avgPrice);
    const costs = Math.max(0, monthlyCosts);
    const rate = egpPerUsd > 0 ? egpPerUsd : 50;
    const gross = subs * price;
    const net = Math.max(0, gross - costs);
    const ops = net * 0.5;
    const foundersPool = net * 0.3;
    const reserve = net * 0.2;
    const perFounderUsd = foundersPool / 2;
    const perFounderEgp = perFounderUsd * rate;
    const foundersPoolEgp = foundersPool * rate;
    // subscribers needed so each founder hits targetSalary (USD/mo)
    const targetPool = Math.max(0, targetSalary) * 2; // 30% pool funding two founders
    const neededNet = targetPool / 0.3;
    const neededSubs = price > 0 ? Math.ceil((neededNet + costs) / price) : 0;
    return { gross, net, ops, foundersPool, reserve, perFounderUsd, perFounderEgp, foundersPoolEgp, neededSubs };
  }, [subscribers, avgPrice, monthlyCosts, egpPerUsd, targetSalary]);

  return (
    <section className="mt-8 rounded-2xl border border-white/[0.12] bg-[#0A0A0A] p-6">
      <h2 className="font-display text-xl">Live Co-Founder Profit, Unit-Economics & Salary Calculator (50/30/20)</h2>
      <p className="mt-1 text-xs text-zinc-500">Net distributable profit after cloud/API costs: 50% Operations/Growth · 30% Co-Founders (50/50) · 20% Reserve. USD + EGP.</p>

      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <NumField label="Active Monthly Subscribers" value={subscribers} min={0} max={10000} step={1} onChange={setSubscribers} />
        <NumField label="Avg Subscription Price ($)" value={avgPrice} min={0} step={1} onChange={setAvgPrice} />
        <NumField label="Monthly AI API + Cloud Costs ($)" value={monthlyCosts} min={0} step={50} onChange={setMonthlyCosts} />
        <NumField label="EGP / USD Rate" value={egpPerUsd} min={1} step={0.5} onChange={setEgpPerUsd} />
        <NumField label="Target Founder Salary ($/mo, each)" value={targetSalary} min={0} step={100} onChange={setTargetSalary} />
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Gross Monthly Revenue" value={`$${money(calc.gross)}`} />
        <Stat label="Net Profit (after costs)" value={`$${money(calc.net)}`} />
        <Stat label="50% Operations & Growth" value={`$${money(calc.ops)}`} />
        <Stat label="20% Emergency Reserve" value={`$${money(calc.reserve)}`} />
        <Stat label="30% Co-Founders Pool" value={`$${money(calc.foundersPool)} / EGP ${money(calc.foundersPoolEgp)}`} />
        <Stat label="Per Co-Founder (USD)" value={`$${money(calc.perFounderUsd)}`} accent />
        <Stat label="Per Co-Founder (EGP)" value={`EGP ${money(calc.perFounderEgp)}`} accent />
        <Stat label="Subs to hit target salary" value={`${money(calc.neededSubs)} paid`} accent />
      </div>
      <p className="mt-3 text-[11px] text-zinc-600">Milestone: ~{money(calc.neededSubs)} paid subscribers needed so each co-founder earns ~${money(targetSalary)}/mo from the 30% pool (50/50).</p>
    </section>
  );
}

function NumField({ label, value, min, max, step, onChange }: { label: string; value: number; min?: number; max?: number; step?: number; onChange: (v: number) => void }) {
  return (
    <label className="block text-xs text-zinc-400">
      {label}
      <input
        type="number"
        value={value}
        min={min}
        max={max}
        step={step ?? 1}
        onChange={(e) => onChange(Number.isFinite(e.target.valueAsNumber) ? e.target.valueAsNumber : 0)}
        className="mt-1 w-full rounded-lg border border-white/[0.12] bg-[#050505] px-3 py-2 text-sm text-white"
      />
      <input
        type="range"
        value={value}
        min={min ?? 0}
        max={max ?? Math.max(value * 2, 1000)}
        step={step ?? 1}
        onChange={(e) => onChange(Number(e.target.value))}
        className="mt-2 w-full"
      />
    </label>
  );
}

function Stat({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <div className={`rounded-xl border p-4 ${accent ? "border-white/25 bg-white/[0.04]" : "border-white/[0.08] bg-[#050505]"}`}>
      <p className="text-[10px] uppercase tracking-widest text-zinc-500">{label}</p>
      <p className="mt-1 text-sm font-semibold text-white">{value}</p>
    </div>
  );
}

/* ---------------- Module 3.4: Shared Co-Founder Kanban ---------------- */
function Kanban() {
  const [tasks, setTasks] = useState<KanbanTask[]>(SEED_TASKS);
  const [title, setTitle] = useState("");
  const [priority, setPriority] = useState<Priority>("P1 High");
  const [assignee, setAssignee] = useState<Assignee>("Founder 1");
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(KANBAN_KEY);
      const saved = safeJsonArray<KanbanTask>(raw, SEED_TASKS);
      if (saved.length > 0) setTasks(saved);
    } catch { /* ignore */ }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try { window.localStorage.setItem(KANBAN_KEY, JSON.stringify(tasks)); } catch { /* ignore */ }
  }, [tasks, hydrated]);

  const addTask = useCallback(() => {
    const clean = sanitizeText(title, 200);
    if (!clean) return;
    const task: KanbanTask = { id: `t-${Date.now()}`, title: clean, priority, assignee, column: "backlog", createdAt: new Date().toISOString() };
    setTasks((cur) => [task, ...cur]);
    setTitle("");
  }, [title, priority, assignee]);

  const move = useCallback((id: string, column: Column) => {
    setTasks((cur) => cur.map((t) => (t.id === id ? { ...t, column } : t)));
  }, []);

  const remove = useCallback((id: string) => setTasks((cur) => cur.filter((t) => t.id !== id)), []);

  const exportJson = useCallback(() => {
    const blob = new Blob([JSON.stringify(tasks, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "black-ghost-hq-kanban.json";
    a.click();
    URL.revokeObjectURL(url);
  }, [tasks]);

  const importJson = useCallback((file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      const text = typeof reader.result === "string" ? reader.result : null;
      const imported = safeJsonArray<KanbanTask>(text, []);
      const clean = imported
        .filter((t) => t && typeof t.title === "string")
        .map((t) => ({
          id: sanitizeText(t.id, 80) || `t-${Date.now()}`,
          title: sanitizeText(t.title, 200),
          priority: (t.priority === "P0 Critical" || t.priority === "P1 High" || t.priority === "P2 Normal") ? t.priority : "P2 Normal",
          assignee: (t.assignee === "Founder 1" || t.assignee === "Founder 2" || t.assignee === "AI Agents") ? t.assignee : "Founder 1",
          column: (t.column === "backlog" || t.column === "in-progress" || t.column === "shipped") ? t.column : "backlog",
          createdAt: typeof t.createdAt === "string" ? t.createdAt : new Date().toISOString(),
        }));
      if (clean.length > 0) setTasks(clean);
    };
    reader.readAsText(file);
  }, []);

  const columns: Column[] = ["backlog", "in-progress", "shipped"];

  return (
    <section className="mt-8 rounded-2xl border border-white/[0.12] bg-[#0A0A0A] p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-xl">Shared Co-Founder Kanban &amp; Launch Checklist</h2>
        <div className="flex gap-2">
          <button type="button" onClick={exportJson} className="rounded-full border border-white/20 px-4 py-1.5 text-xs hover:bg-white/10">Export JSON</button>
          <label className="rounded-full border border-white/20 px-4 py-1.5 text-xs hover:bg-white/10">
            Import JSON
            <input type="file" accept="application/json" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) importJson(f); }} />
          </label>
        </div>
      </div>

      <div className="mt-4 grid gap-2 sm:grid-cols-[1fr_auto_auto_auto]">
        <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="New task…" className="rounded-lg border border-white/[0.12] bg-[#050505] px-3 py-2 text-sm text-white" />
        <select value={priority} onChange={(e) => setPriority(e.target.value as Priority)} className="rounded-lg border border-white/[0.12] bg-[#050505] px-3 py-2 text-sm text-white">
          <option>P0 Critical</option><option>P1 High</option><option>P2 Normal</option>
        </select>
        <select value={assignee} onChange={(e) => setAssignee(e.target.value as Assignee)} className="rounded-lg border border-white/[0.12] bg-[#050505] px-3 py-2 text-sm text-white">
          <option>Founder 1</option><option>Founder 2</option><option>AI Agents</option>
        </select>
        <button type="button" onClick={addTask} className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-black hover:opacity-90">Add</button>
      </div>

      <div className="mt-5 grid gap-4 lg:grid-cols-3">
        {columns.map((col) => (
          <div key={col} className="rounded-xl border border-white/[0.08] bg-[#050505] p-3">
            <h3 className="text-xs uppercase tracking-widest text-zinc-500">{COLUMN_LABELS[col]}</h3>
            <ul className="mt-3 space-y-2">
              {tasks.filter((t) => t.column === col).map((task) => (
                <li key={task.id} className="rounded-lg border border-white/[0.08] bg-[#0A0A0A] p-3 text-sm">
                  <p className="text-white">{task.title}</p>
                  <p className="mt-1 text-[10px] text-zinc-500">{task.priority} · {task.assignee}</p>
                  <div className="mt-2 flex flex-wrap gap-1">
                    {columns.filter((c) => c !== col).map((c) => (
                      <button key={c} type="button" onClick={() => move(task.id, c)} className="rounded border border-white/15 px-2 py-0.5 text-[10px] hover:bg-white/10">→ {COLUMN_LABELS[c]}</button>
                    ))}
                    <button type="button" onClick={() => remove(task.id)} className="rounded border border-white/15 px-2 py-0.5 text-[10px] text-zinc-400 hover:bg-white/10">Delete</button>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <p className="mt-3 text-[11px] text-zinc-600">Persisted in localStorage. Share via JSON Export/Import backup. Pre-populated launch checklist.</p>
    </section>
  );
}
