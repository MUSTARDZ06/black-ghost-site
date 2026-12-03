import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const TARGET_URL = process.env.SENTINEL_TARGET_URL || "https://black-ghost.vercel.app";
const REQUIRED_SECURITY_HEADERS = [
  "x-frame-options",
  "x-content-type-options",
  "referrer-policy",
  "permissions-policy",
] as const;

interface SentinelReport {
  ok: boolean;
  target: string;
  checkedAt: string;
  httpStatus: number | null;
  responseTimeMs: number | null;
  securityHeaders: Record<string, string | null>;
  missingSecurityHeaders: string[];
  error: string | null;
  notified: boolean;
  notificationError: string | null;
}

async function notify(message: string): Promise<{ ok: boolean; error: string | null }> {
  // Optional Telegram alert. Secrets come from env; never returned/printed.
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  const n8nWebhook = process.env.SENTINEL_N8N_WEBHOOK_URL;

  let ok = true;
  let error: string | null = null;

  if (token && chatId) {
    try {
      const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chat_id: chatId, text: message }),
        signal: AbortSignal.timeout(10000),
      });
      if (!res.ok) { ok = false; error = `telegram_${res.status}`; }
    } catch {
      ok = false; error = "telegram_request_failed";
    }
  }

  if (n8nWebhook) {
    try {
      const res = await fetch(n8nWebhook, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ source: "black-ghost-sentinel", message }),
        signal: AbortSignal.timeout(10000),
      });
      if (!res.ok) { ok = false; error = `n8n_${res.status}`; }
    } catch {
      ok = false; error = "n8n_request_failed";
    }
  }

  return { ok, error };
}

export async function GET(): Promise<NextResponse<SentinelReport>> {
  const started = Date.now();
  let httpStatus: number | null = null;
  let error: string | null = null;
  const securityHeaders: Record<string, string | null> = {};
  let uptime = false;

  try {
    const res = await fetch(TARGET_URL, {
      method: "GET",
      redirect: "follow",
      signal: AbortSignal.timeout(15000),
      headers: { "User-Agent": "black-ghost-sentinel" },
    });
    httpStatus = res.status;
    uptime = res.ok;
    for (const name of REQUIRED_SECURITY_HEADERS) securityHeaders[name] = res.headers.get(name);
  } catch {
    error = "request_failed";
  }

  const responseTimeMs = Date.now() - started;
  const missingSecurityHeaders = REQUIRED_SECURITY_HEADERS.filter((name) => !securityHeaders[name]);
  const ok = uptime && missingSecurityHeaders.length === 0 && error === null;

  let notified = false;
  let notificationError: string | null = null;
  if (!ok) {
    const message =
      `BLACK GHOST SENTINEL ALERT\n` +
      `target=${TARGET_URL}\n` +
      `uptime=${uptime} http=${httpStatus ?? "n/a"}\n` +
      `missingHeaders=${missingSecurityHeaders.join(",") || "none"}\n` +
      `error=${error ?? "none"}`;
    const result = await notify(message);
    notified = result.ok;
    notificationError = result.error;
  }

  const report: SentinelReport = {
    ok,
    target: TARGET_URL,
    checkedAt: new Date().toISOString(),
    httpStatus,
    responseTimeMs,
    securityHeaders,
    missingSecurityHeaders,
    error,
    notified,
    notificationError,
  };

  return NextResponse.json(report, { status: ok ? 200 : 503 });
}
