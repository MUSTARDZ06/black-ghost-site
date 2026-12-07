import { NextRequest, NextResponse } from "next/server";
import { HQ_SESSION_COOKIE, HQ_SESSION_TTL_SECONDS, hqOwnerSecret, hqSessionCookie, hqSessionToken, secureEqual } from "@/lib/hq-auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function unauthorized(): NextResponse { return NextResponse.json({ ok: false, error: "unauthorized" }, { status: 401 }); }
function notConfigured(): NextResponse { return NextResponse.json({ ok: false, error: "owner_lock_not_configured" }, { status: 503 }); }

export async function POST(req: NextRequest): Promise<NextResponse> {
  const secret = hqOwnerSecret();
  if (!secret) return notConfigured();

  let body: unknown = {};
  try { body = (await req.json()) as unknown; } catch { return NextResponse.json({ ok: false, error: "invalid_json" }, { status: 400 }); }
  const supplied = typeof body === "object" && body !== null && typeof (body as { passcode?: unknown }).passcode === "string" ? (body as { passcode: string }).passcode : "";
  if (!secureEqual(supplied, secret)) return unauthorized();

  const response = NextResponse.json({ ok: true });
  const cookie = hqSessionCookie(secret);
  response.cookies.set(cookie.name, cookie.value, {
    httpOnly: cookie.httpOnly,
    sameSite: cookie.sameSite,
    secure: cookie.secure,
    path: cookie.path,
    maxAge: HQ_SESSION_TTL_SECONDS,
  });
  return response;
}

export async function GET(req: NextRequest): Promise<NextResponse> {
  const secret = hqOwnerSecret();
  if (!secret) return notConfigured();
  const session = req.cookies.get(HQ_SESSION_COOKIE)?.value || "";
  if (!secureEqual(session, hqSessionToken(secret))) return unauthorized();
  return NextResponse.json({ ok: true });
}

export async function DELETE(): Promise<NextResponse> {
  const response = NextResponse.json({ ok: true });
  response.cookies.set(HQ_SESSION_COOKIE, "", { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 0 });
  return response;
}
