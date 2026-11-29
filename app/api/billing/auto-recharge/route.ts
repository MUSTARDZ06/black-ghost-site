import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { setSessionCookie } from "@/lib/auth";
import { setAutoRecharge } from "@/lib/db";
import { ensureRequestUser } from "@/lib/session";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  const enabled = Boolean(body.enabled);
  const { user, token } = await ensureRequestUser(request);
  const value = await setAutoRecharge(user.id, enabled);
  const response = NextResponse.json({ ok: true, autoRecharge: value });
  if (token) setSessionCookie(response, token);
  return response;
}
