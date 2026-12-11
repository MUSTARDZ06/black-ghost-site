import { NextResponse } from "next/server";
import { sanitizeText } from "@/lib/sanitize";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type NotifyEvent = "visitor" | "subscription" | "agent_alert";
type Details = Record<string, string>;

interface NotifyBody { event?: unknown; details?: unknown }

const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX = 5;
const rateLimit = new Map<string, { count: number; resetAt: number }>();

const AGENT_BY_EVENT: Record<NotifyEvent, string> = {
  visitor: "Agent #66 HQ Telemetry Aggregator",
  subscription: "Agent #79 Webhook Dispatcher",
  agent_alert: "Agent #66 HQ Telemetry Aggregator",
};

const BLOCKED_DETAIL_KEYS = /key|token|secret|password|passcode|credential|auth/i;

function isNotifyEvent(v: unknown): v is NotifyEvent { return v === "visitor" || v === "subscription" || v === "agent_alert"; }

function cleanDetails(v: unknown): Details {
  if (typeof v !== "object" || v === null || Array.isArray(v)) return {};
  const out: Details = {};
  let count = 0;
  for (const [key, value] of Object.entries(v as Record<string, unknown>)) {
    if (count >= 25) break;
    if (typeof value !== "string") continue;
    const safeKey = key.replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 64);
    if (!safeKey || BLOCKED_DETAIL_KEYS.test(safeKey)) continue;
    out[safeKey] = sanitizeText(value, 300);
    count++;
  }
  return out;
}

function formatMessage(event: NotifyEvent, details: Details): string {
  const agent = AGENT_BY_EVENT[event];
  const lines = [`BLACK GHOST`, `${agent}`, `event=${event}`];
  for (const [key, value] of Object.entries(details)) lines.push(`${key}=${value}`);
  return lines.join("\n").slice(0, 3500);
}

function checkRateLimit(key: string): boolean {
  const now = Date.now();
  const bucket = rateLimit.get(key);
  if (!bucket || bucket.resetAt <= now) { rateLimit.set(key, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS }); return true; }
  if (bucket.count >= RATE_LIMIT_MAX) return false;
  bucket.count++;
  return true;
}

function json(status: number, body: Record<string, unknown>) { return NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } }); }

type SendResult = { ok: true; sent: true } | { ok: true; skipped: string } | { ok: false; error: string };

async function sendNtfy(message: string, event: NotifyEvent): Promise<SendResult> {
  const topic = process.env.NTFY_TOPIC || "";
  if (!topic) return { ok: true, skipped: "no_ntfy_topic" };
  const safeTopic = topic.replace(/^\/+/, ""); // topic name, not full URL
  const url = `https://ntfy.sh/${encodeURIComponent(safeTopic)}`;
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "text/plain; charset=utf-8", Title: `BLACK GHOST ${event}`, Priority: event === "agent_alert" ? "high" : "default" },
      body: message,
      cache: "no-store",
      signal: AbortSignal.timeout(10000),
    });
    if (!res.ok) return { ok: false, error: `ntfy_${res.status}` };
    return { ok: true, sent: true };
  } catch { return { ok: false, error: "ntfy_request_failed" }; }
}

async function sendTelegram(message: string, event: NotifyEvent): Promise<SendResult> {
  const token = process.env.TELEGRAM_BOT_TOKEN || "";
  const chatId = process.env.TELEGRAM_CHAT_ID || "";
  if (!token) return { ok: true, skipped: "no_telegram_token" };
  if (!chatId) return { ok: true, skipped: "no_telegram_chat_id" };
  try {
    const res = await fetch(`https://api.telegram.org/bot${encodeURIComponent(token)}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: chatId, text: `${message}`.slice(0, 4000), disable_notification: event !== "agent_alert" }),
      cache: "no-store",
      signal: AbortSignal.timeout(10000),
    });
    if (!res.ok) return { ok: false, error: `telegram_${res.status}` };
    return { ok: true, sent: true };
  } catch { return { ok: false, error: "telegram_request_failed" }; }
}

async function sendWhatsAppProvider(event: NotifyEvent, details: Details = {}): Promise<SendResult> {
  const phone = process.env.WHATSAPP_PHONE || "";
  const apiKey = process.env.WHATSAPP_API_KEY || "";
  if (!phone || !apiKey) return { ok: true, skipped: "no_whatsapp_configured" };

  const message = formatMessage(event, cleanDetails(details));
  const url = `https://api.callmebot.com/whatsapp.php?phone=${encodeURIComponent(phone)}&text=${encodeURIComponent(message)}&apikey=${encodeURIComponent(apiKey)}`;
  try {
    const res = await fetch(url, { method: "GET", cache: "no-store", signal: AbortSignal.timeout(10000) });
    if (!res.ok) return { ok: false, error: `whatsapp_${res.status}` };
    return { ok: true, sent: true };
  } catch { return { ok: false, error: "whatsapp_request_failed" }; }
}

export async function sendNotification(event: NotifyEvent, details: Details = {}): Promise<SendResult> {
  const message = formatMessage(event, cleanDetails(details));
  const attempts = await Promise.all([
    sendWhatsAppProvider(event, details), // CallMeBot is optional
    sendNtfy(message, event),
    sendTelegram(message, event),
  ]);
  if (attempts.some((a) => a.ok && "sent" in a)) return { ok: true, sent: true };
  const failures = attempts.filter((a): a is { ok: false; error: string } => !a.ok);
  if (failures.length) return { ok: false, error: failures.map((f) => f.error).slice(0, 5).join(",") || "notification_dispatch_failed" };
  return { ok: true, skipped: "no_notification_channels_configured" };
}

export async function sendWhatsAppNotification(event: NotifyEvent, details: Details = {}): Promise<SendResult> { return sendNotification(event, details); }

export async function POST(req: Request): Promise<NextResponse> {
  const ip = (req.headers.get("x-forwarded-for") || req.headers.get("x-real-ip") || "unknown").split(",")[0].trim() || "unknown";
  let body: NotifyBody = {};
  try { body = (await req.json()) as NotifyBody; } catch { return json(400, { ok: false, error: "invalid_json" }); }

  if (!isNotifyEvent(body.event)) return json(400, { ok: false, error: "invalid_event" });
  const event = body.event;
  if (!checkRateLimit(`${ip}:${event}`)) return json(429, { ok: false, error: "rate_limited" });
  const result = await sendNotification(event, cleanDetails(body.details));
  if (result.ok) return json(200, result);
  return json(502, result); // provider failure, secrets/provider body not returned
}
