import { NextResponse } from "next/server";
import { AGENTS_101, type Agent } from "@/lib/agents101";
import { HQ_SESSION_COOKIE, hqOwnerSecret, hqSessionToken, secureEqual } from "@/lib/hq-auth";
import { sendWhatsAppNotification } from "@/app/api/notify/route";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const FALLBACK_MODELS = ["Qwen/Qwen2.5-72B-Instruct", "Gemini 2.5 Flash"] as const;

function safeEqual(a: string, b: string): boolean { return secureEqual(a, b); }

function ownerPasscode(): string { return hqOwnerSecret(); }

function bearerToken(req: Request): string {
  const auth = req.headers.get("authorization") || "";
  return auth.toLowerCase().startsWith("bearer ") ? auth.slice(7).trim() : "";
}

function readCookie(req: Request, name: string): string | undefined {
  const header = req.headers.get("cookie") || "";
  for (const part of header.split(";")) {
    const i = part.indexOf("=");
    if (i === -1) continue;
    const key = part.slice(0, i).trim();
    if (key === name) { try { return decodeURIComponent(part.slice(i + 1).trim()); } catch { return undefined; } }
  }
  return undefined;
}

function authorized(req: Request): boolean {
  const secret = ownerPasscode();
  if (!secret) return false;
  const explicit = req.headers.get("x-owner-token") || "";
  const provided = explicit || bearerToken(req);
  if (provided && safeEqual(provided, secret)) return true;
  const session = readCookie(req, HQ_SESSION_COOKIE) || "";
  return Boolean(session) && safeEqual(session, hqSessionToken(secret));
}

function operationalRole(agent: Agent): string {
  const title = agent.title.toLowerCase();
  if (agent.id === 101) return "Master Orchestrator";
  if (title.includes("security") || title.includes("appsec") || title.includes("secret")) return "Security Guard";
  if (title.includes("performance") || title.includes("latency")) return "Latency Auditor";
  if (title.includes("sentinel") || title.includes("monitor")) return "Uptime Sentinel";
  if (title.includes("technology") || title.includes("architect")) return "Reliability Architect";
  if (title.includes("data")) return "Telemetry Validator";
  return `${agent.tierName} Ops Specialist`;
}

function systemPrompt(agent: Agent): string {
  return [
    `You are private BLACK GHOST Agent #${String(agent.id).padStart(3, "0")} — ${agent.title}.`,
    `Operational role: ${operationalRole(agent)}. Tier: ${agent.tierName}.`,
    `Core mandate: ${agent.mandate}`,
    `Deliverables: ${agent.deliverables.join(", ")}`,
    "You are owner-only. Never expose secrets. Never claim an action, test, deployment, provider response, or repair that was not actually verified.",
    "Produce concise structured English. Recommend safe reversible steps. Escalate risky/irreversible changes for explicit owner approval.",
  ].join("\n");
}

const OPS_ROSTER = AGENTS_101.map((agent) => ({
  id: `#${String(agent.id).padStart(3, "0")}`,
  number: agent.id,
  title: agent.title,
  tier: agent.tier,
  tierName: agent.tierName,
  role: operationalRole(agent),
  systemPrompt: systemPrompt(agent),
  fallbackModels: [...FALLBACK_MODELS],
  status: "registered",
  lastRunAt: null as string | null,
  lastResult: null as string | null,
}));

async function tryChatCompletion(url: string, headers: Record<string, string>, body: unknown): Promise<string | null> {
  try {
    const res = await fetch(url, { method: "POST", headers, body: JSON.stringify(body), signal: AbortSignal.timeout(20000) });
    if (!res.ok) return null;
    const data: unknown = await res.json().catch(() => null);
    if (!isRecord(data)) return null;
    const choices = data.choices;
    if (Array.isArray(choices) && choices.length > 0) {
      const first = choices[0];
      if (isRecord(first) && isRecord(first.message) && typeof first.message.content === "string" && first.message.content.trim()) return first.message.content.trim().slice(0, 4000);
    }
    return null;
  } catch { return null; }
}

function isRecord(v: unknown): v is Record<string, unknown> { return typeof v === "object" && v !== null && !Array.isArray(v); }

async function callQwen(system: string, task: string): Promise<string | null> {
  const token = process.env.HF_TOKEN || "";
  if (!token) return null;
  return tryChatCompletion(
    "https://router.huggingface.co/v1/chat/completions",
    { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    { model: "Qwen/Qwen2.5-72B-Instruct", messages: [{ role: "system", content: system }, { role: "user", content: task }], max_tokens: 700, temperature: 0.3 },
  );
}

async function callGemini(system: string, task: string): Promise<string | null> {
  const key = process.env.GEMINI_API_KEY || "";
  if (!key) return null;
  try {
    const res = await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify({ systemInstruction: { parts: [{ text: system }] }, contents: [{ role: "user", parts: [{ text: task }] }], generationConfig: { maxOutputTokens: 700, temperature: 0.3 } }),
      signal: AbortSignal.timeout(20000),
    });
    if (!res.ok) return null;
    const data: unknown = await res.json().catch(() => null);
    if (!isRecord(data) || !Array.isArray(data.candidates)) return null;
    const first = data.candidates[0];
    if (!isRecord(first) || !isRecord(first.content) || !Array.isArray(first.content.parts)) return null;
    const text = first.content.parts.map((p) => (isRecord(p) && typeof p.text === "string" ? p.text : "")).join("").trim();
    return text ? text.slice(0, 4000) : null;
  } catch { return null; }
}

function unauthorized() {
  return NextResponse.json({ ok: false, error: "unauthorized" }, { status: 401, headers: { "Cache-Control": "no-store" } });
}

function validateRoster(): string[] {
  const errors: string[] = [];
  if (AGENTS_101.length !== 101) errors.push(`roster_length_${AGENTS_101.length}`);
  const ids = new Set(AGENTS_101.map((a) => a.id));
  for (let id = 1; id <= 101; id++) if (!ids.has(id)) errors.push(`missing_agent_${id}`);
  for (const a of AGENTS_101) {
    if (!a.title.trim()) errors.push(`missing_title_${a.id}`);
    if (!a.mandate.trim()) errors.push(`missing_mandate_${a.id}`);
  }
  for (const a of OPS_ROSTER) if (!a.systemPrompt.trim() || a.fallbackModels.length !== 2) errors.push(`invalid_ops_prompt_${a.number}`);
  return errors;
}

export async function GET(req: Request): Promise<NextResponse> {
  if (!authorized(req)) return unauthorized();
  const rosterErrors = validateRoster();
  return NextResponse.json(
    {
      ok: rosterErrors.length === 0,
      totalAgents: OPS_ROSTER.length,
      activeCount: OPS_ROSTER.filter((a) => a.status === "registered").length,
      lastSweepTimestamp: null,
      autoFixesApplied: 0,
      providerHealth: {
        hfTokenConfigured: Boolean(process.env.HF_TOKEN),
        geminiKeyConfigured: Boolean(process.env.GEMINI_API_KEY),
        verifiedLive: false,
      },
      rosterErrors,
      agents: OPS_ROSTER,
      limits: { dispatchExecutorConfigured: true, dispatchScope: "single_agent_qwen_gemini", fullSweepConfigured: false, persistenceConfigured: false, noSideEffects: true },
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}

interface OpsPostBody { agentId?: unknown; task?: unknown; fullSweep?: unknown }

export async function POST(req: Request): Promise<NextResponse> {
  if (!authorized(req)) return unauthorized();
  let body: OpsPostBody = {};
  try { body = (await req.json()) as OpsPostBody; } catch { return NextResponse.json({ ok: false, error: "invalid_json" }, { status: 400, headers: { "Cache-Control": "no-store" } }); }

  if (body.fullSweep === true) return NextResponse.json({ ok: false, error: "fullSweep_not_supported", noSideEffects: true }, { status: 400, headers: { "Cache-Control": "no-store" } });

  const agentId = typeof body.agentId === "number" ? body.agentId : null;
  if (agentId === null || !Number.isInteger(agentId) || agentId < 1 || agentId > 101) return NextResponse.json({ ok: false, error: "invalid_agent_id" }, { status: 400, headers: { "Cache-Control": "no-store" } });
  const task = typeof body.task === "string" ? body.task.trim().slice(0, 1000) : "";
  if (!task) return NextResponse.json({ ok: false, error: "task_required" }, { status: 400, headers: { "Cache-Control": "no-store" } });

  const agent = AGENTS_101.find((a) => a.id === agentId);
  if (!agent) return NextResponse.json({ ok: false, error: "agent_not_found" }, { status: 404, headers: { "Cache-Control": "no-store" } });
  const ops = OPS_ROSTER.find((a) => a.number === agentId);
  const prompt = ops?.systemPrompt || systemPrompt(agent);
  const title = agent.title;
  const started = Date.now();

  const qwenResult = await callQwen(prompt, task);
  const modelUsed = qwenResult ? "Qwen/Qwen2.5-72B-Instruct" : null;
  let result = qwenResult;
  let usedModel = modelUsed || "";

  if (!result) {
    const geminiResult = await callGemini(prompt, task);
    if (geminiResult) { result = geminiResult; usedModel = "Gemini 2.5 Flash"; }
  }

  const latencyMs = Date.now() - started;
  if (!result) {
    await sendWhatsAppNotification("agent_alert", {
      agentId: `#${String(agentId).padStart(3, "0")}`,
      title,
      reason: "provider_failure_503",
    });
    return NextResponse.json(
      { ok: false, error: "no_provider_configured_or_calls_failed", agentId: `#${String(agentId).padStart(3, "0")}`, title, latencyMs, noSideEffects: false, notificationMayHaveBeenSent: true },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }

  return NextResponse.json(
    {
      ok: true,
      agentId: `#${String(agentId).padStart(3, "0")}`,
      title,
      modelUsed: usedModel || modelUsed || "Gemini 2.5 Flash",
      latencyMs,
      result,
      noSideEffects: true,
      persistence: false,
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
