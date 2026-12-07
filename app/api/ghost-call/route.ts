import { NextResponse } from "next/server";
import { AGENTS_101 } from "@/lib/agents101";
import { sanitizeText } from "@/lib/sanitize";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_BODY_BYTES = 64 * 1024;

type JsonRecord = Record<string, unknown>;

function isRecord(v: unknown): v is JsonRecord {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

function pickString(...values: unknown[]): string {
  for (const v of values) {
    if (typeof v === "string" && v.trim()) return v;
  }
  return "";
}

function getToolCalls(message: JsonRecord): JsonRecord[] {
  const calls = message.toolCalls ?? message.toolCallList ?? message.tool_calls;
  return Array.isArray(calls) ? calls.filter(isRecord) : [];
}

function toolCallId(call: JsonRecord): string {
  return pickString(call.id, call.toolCallId, call.tool_call_id, call.name) || "call";
}

function toolCallPrompt(call: JsonRecord): string {
  const args = call.arguments ?? call.args ?? call.parameters ?? call.input;
  if (typeof args === "string") {
    try {
      const parsed: unknown = JSON.parse(args);
      if (isRecord(parsed)) return pickString(parsed.prompt, parsed.message, parsed.query, parsed.text, parsed.task, parsed.transcript);
    } catch {
      return args;
    }
    return args;
  }
  if (isRecord(args)) return pickString(args.prompt, args.message, args.query, args.text, args.task, args.transcript);
  return pickString(call.message, call.prompt, call.query, call.text, call.transcript);
}

function extractPrompt(body: unknown, form: Record<string, string>): string {
  // Twilio Voice
  const twilio = pickString(form.SpeechResult, form.Transcript, form.Body, form.speechResult, form.transcript);
  if (twilio) return twilio;

  if (!isRecord(body)) return "";
  const message = isRecord(body.message) ? body.message : {};
  const artifact = isRecord(message.artifact) ? message.artifact : {};

  // Vapi tool-calls
  for (const call of getToolCalls(message)) {
    const p = toolCallPrompt(call);
    if (p) return p;
  }

  // Vapi transcripts / messages
  if (Array.isArray(message.messages)) {
    for (let i = message.messages.length - 1; i >= 0; i--) {
      const m = message.messages[i];
      if (!isRecord(m)) continue;
      const role = pickString(m.role);
      if (role && role !== "user") continue;
      const c = pickString(m.content, m.message, m.transcript, m.text);
      if (c) return c;
    }
  }
  if (Array.isArray(artifact.messages)) {
    for (let i = artifact.messages.length - 1; i >= 0; i--) {
      const m = artifact.messages[i];
      if (!isRecord(m)) continue;
      const role = pickString(m.role);
      if (role && role !== "user") continue;
      const c = pickString(m.content, m.message, m.transcript, m.text);
      if (c) return c;
    }
  }

  return pickString(
    message.transcript,
    message.content,
    message.message,
    message.userInput,
    message.speech,
    message.text,
    artifact.transcript,
    artifact.summary,
    body.transcript,
    body.speech,
    body.message,
    body.prompt,
    body.text,
    body.query,
    typeof body.message === "string" ? body.message : undefined,
  );
}

function ownerSecret(): string {
  return process.env.GHOST_OWNER_PASSCODE || process.env.GHOST_CALL_SECRET || "";
}

function authorized(req: Request): boolean {
  const secret = ownerSecret();
  if (!secret) return false; // mandatory owner lock; never default-open
  const header = req.headers.get("x-ghost-passcode") || req.headers.get("x-ghost-call-secret") || req.headers.get("authorization") || "";
  return header === secret || header === `Bearer ${secret}`;
}

const GHOST_SYSTEM = "You are GHOST, a calm, laid-back English best-friend assistant. Speak in relaxed unhurried en-US English. No rush. Honest; no fake success. The BLACK GHOST 101-agent matrix is available as context/count only; do not claim remote agent execution, persistence, tools, webhooks, or side effects. Keep the response concise and natural for speech.";

function agentContext(): string {
  return AGENTS_101.slice(0, 101).map((a) => `#${a.id} ${a.title} (${a.tierName}): ${a.mandate}`).join("\n").slice(0, 12000);
}

async function tryChatCompletion(url: string, headers: Record<string, string>, body: unknown): Promise<string | null> {
  try {
    const res = await fetch(url, { method: "POST", headers, body: JSON.stringify(body), signal: AbortSignal.timeout(15000) });
    if (!res.ok) return null;
    const data: unknown = await res.json().catch(() => null);
    if (!isRecord(data)) return null;
    const choices = data.choices;
    if (Array.isArray(choices) && choices.length > 0) {
      const first = choices[0];
      if (isRecord(first) && isRecord(first.message)) {
        const content = first.message.content;
        if (typeof content === "string" && content.trim()) return sanitizeText(content, 2000);
      }
    }
    return null;
  } catch {
    return null;
  }
}

async function callQwen(prompt: string, model: string, hfToken: string): Promise<string | null> {
  return tryChatCompletion(
    "https://router.huggingface.co/v1/chat/completions",
    { "Content-Type": "application/json", Authorization: `Bearer ${hfToken}` },
    {
      model,
      messages: [
        { role: "system", content: GHOST_SYSTEM + "\n\n101-agent context:\n" + agentContext() },
        { role: "user", content: prompt },
      ],
      max_tokens: 350,
      temperature: 0.4,
    },
  );
}

async function callGemini(prompt: string, geminiKey: string): Promise<string | null> {
  try {
    const res = await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": geminiKey },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: GHOST_SYSTEM }] },
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        generationConfig: { maxOutputTokens: 350, temperature: 0.4 },
      }),
      signal: AbortSignal.timeout(15000),
    });
    if (!res.ok) return null;
    const data: unknown = await res.json().catch(() => null);
    if (!isRecord(data) || !Array.isArray(data.candidates)) return null;
    const first = data.candidates[0];
    if (!isRecord(first) || !isRecord(first.content) || !Array.isArray(first.content.parts)) return null;
    const text = first.content.parts.map((p) => (isRecord(p) && typeof p.text === "string" ? p.text : "")).join("").trim();
    return text ? sanitizeText(text, 2000) : null;
  } catch {
    return null;
  }
}

async function spokenResponse(prompt: string): Promise<string> {
  const clean = sanitizeText(prompt, 1000);
  if (!clean) return "Hey Boss, take your time, man. No rush today—just tell me what you need whenever you're ready.";

  const hfToken = process.env.HF_TOKEN || "";
  const geminiKey = process.env.GEMINI_API_KEY || "";

  if (hfToken) {
    const qwen25 = await callQwen(clean, "Qwen/Qwen2.5-72B-Instruct", hfToken);
    if (qwen25) return qwen25;
    const qwen3 = await callQwen(clean, "Qwen/Qwen3-235B-A22B", hfToken);
    if (qwen3) return qwen3;
  }

  if (geminiKey) {
    const gemini = await callGemini(clean, geminiKey);
    if (gemini) return gemini;
  }

  return `I heard you, Boss. I couldn't reach a configured model right now, so no remote action has been executed or saved. Try again in a moment.`;
}

function escapeXml(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");
}

export async function GET(req: Request): Promise<NextResponse> {
  if (!ownerSecret()) return NextResponse.json({ ok: false, error: "owner_lock_not_configured" }, { status: 503 });
  if (!authorized(req)) return NextResponse.json({ ok: false, error: "unauthorized" }, { status: 401 });
  return NextResponse.json({ ok: true, ownerOnly: true, locked: true, noSideEffects: true, agentCount: AGENTS_101.length, phase: "minimal-ghost-call" });
}

export async function POST(req: Request): Promise<NextResponse | Response> {
  if (!ownerSecret()) return NextResponse.json({ ok: false, error: "owner_lock_not_configured" }, { status: 503 });
  if (!authorized(req)) return NextResponse.json({ ok: false, error: "unauthorized" }, { status: 401 });

  const contentType = req.headers.get("content-type") || "";
  const raw = await req.text().catch(() => "");
  if (raw.length > MAX_BODY_BYTES) return NextResponse.json({ ok: false, error: "body_too_large" }, { status: 413 });

  let body: unknown = {};
  let form: Record<string, string> = {};

  if (contentType.includes("application/x-www-form-urlencoded")) {
    const params = new URLSearchParams(raw);
    params.forEach((value, key) => { form[key] = value; });
  } else if (raw.trim()) {
    try {
      body = JSON.parse(raw) as unknown;
    } catch {
      return NextResponse.json({ ok: false, error: "invalid_json" }, { status: 400 });
    }
  }

  const prompt = sanitizeText(extractPrompt(body, form), 1000);
  const spoken = await spokenResponse(prompt);
  const agentCount = AGENTS_101.length;
  const type = isRecord(body) && isRecord(body.message) ? pickString(body.message.type) : "";

  // Twilio wants TwiML; Vapi/others get JSON. Optional model calls only; no persistence or side effects.
  const wantsTwiML = contentType.includes("application/x-www-form-urlencoded") || pickString(form.To, form.From).length > 0;
  if (wantsTwiML) {
    const xml = `<?xml version="1.0" encoding="UTF-8"?><Response><Say>${escapeXml(spoken)}</Say></Response>`;
    return new Response(xml, { status: 200, headers: { "Content-Type": "text/xml; charset=utf-8" } });
  }

  if (type === "end-of-call-report") return NextResponse.json({ ok: true, accepted: true, noSideEffects: true, agentCount });

  if (type === "tool-calls") {
    const message = isRecord(body) && isRecord(body.message) ? body.message : {};
    const results = getToolCalls(message).map((call) => ({ toolCallId: toolCallId(call), result: spoken }));
    return NextResponse.json({ ok: true, results, spokenResponse: spoken, noSideEffects: true, agentCount });
  }

  if (type === "assistant-request") return NextResponse.json({ ok: true, assistant: { firstMessage: spoken }, spokenResponse: spoken, noSideEffects: true, agentCount });

  return NextResponse.json({
    ok: true,
    spokenResponse: spoken,
    providerNeutral: true,
    noSideEffects: true,
    ownerOnly: true,
    agentMatrix: { count: agentCount, source: "lib/agents101.ts", remoteActionsExecuted: false },
    message: "Minimal Phase 3 endpoint; Vapi/Twilio provider auth and live phone verification not performed.",
  });
}
