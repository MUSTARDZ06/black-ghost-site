import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { setSessionCookie } from "@/lib/auth";
import { listMedia } from "@/lib/db";
import { ensureRequestUser } from "@/lib/session";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  const { user, token } = await ensureRequestUser(request);
  const media = await listMedia(user.id);
  const response = NextResponse.json({ media });
  if (token) setSessionCookie(response, token);
  return response;
}
