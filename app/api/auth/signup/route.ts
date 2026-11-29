import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { hashPassword } from "@/lib/auth";
import { createUser, findUserByEmail } from "@/lib/db";
import { FREE_CREDITS, signInResponse } from "@/lib/session";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  const email = String(body.email ?? "").trim().toLowerCase();
  const password = String(body.password ?? "");
  const name = String(body.name ?? "").trim().slice(0, 60);

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
  }
  if (password.length < 8) {
    return NextResponse.json({ error: "Password must be at least 8 characters." }, { status: 400 });
  }

  const existing = await findUserByEmail(email);
  if (existing) {
    return NextResponse.json({ error: "An account with that email already exists." }, { status: 409 });
  }

  const credentials = hashPassword(password);
  const user = await createUser({
    email,
    name: name || email.split("@")[0],
    passwordHash: credentials.hash,
    salt: credentials.salt,
    credits: FREE_CREDITS,
    isGuest: false,
  });

  return signInResponse(user);
}
