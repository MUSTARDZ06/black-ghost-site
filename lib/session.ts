import { randomUUID } from "node:crypto";
import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { setSessionCookie, signSession, verifySession, SESSION_COOKIE } from "@/lib/auth";
import { createUser, findUserById } from "@/lib/db";
import { FREE_CREDITS } from "@/lib/plans";
import type { User } from "@/lib/types";

export { FREE_CREDITS };

export async function requestUser(request: NextRequest): Promise<User | null> {
  const userId = await verifySession(request.cookies.get(SESSION_COOKIE)?.value);
  if (!userId) return null;
  return findUserById(userId);
}

export async function ensureRequestUser(
  request: NextRequest,
): Promise<{ user: User; token: string | null }> {
  const existing = await requestUser(request);
  if (existing) return { user: existing, token: null };
  const guest = await createUser({
    email: null,
    name: "Ghost Guest",
    passwordHash: null,
    salt: null,
    credits: FREE_CREDITS,
    isGuest: true,
  });
  return { user: guest, token: await signSession(guest.id) };
}

export async function signInResponse(user: User): Promise<NextResponse> {
  const response = NextResponse.json({ ok: true });
  setSessionCookie(response, await signSession(user.id));
  return response;
}

export async function issueGuestId(): Promise<string> {
  return randomUUID();
}
