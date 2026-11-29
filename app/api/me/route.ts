import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { setSessionCookie } from "@/lib/auth";
import { ensureRequestUser } from "@/lib/session";
import { toPublicUser } from "@/lib/types";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  const { user, token } = await ensureRequestUser(request);
  const response = NextResponse.json({ user: toPublicUser(user) });
  if (token) setSessionCookie(response, token);
  return response;
}
