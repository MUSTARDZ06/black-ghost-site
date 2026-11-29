import { randomUUID } from "node:crypto";
import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { createUser } from "@/lib/db";
import { FREE_CREDITS } from "@/lib/plans";
import { signInResponse } from "@/lib/session";

export const runtime = "nodejs";

const PROVIDERS = {
  google: "Google",
  apple: "Apple",
  github: "GitHub",
  x: "X",
} as const;

export async function POST(request: NextRequest) {
  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  const provider = String(body.provider ?? "") as keyof typeof PROVIDERS;
  if (!(provider in PROVIDERS)) {
    return NextResponse.json({ error: "Unsupported provider." }, { status: 400 });
  }

  const id = randomUUID().slice(0, 8);
  const user = await createUser({
    email: `${provider}.${id}@ghost.demo`,
    name: `${PROVIDERS[provider]} Creator`,
    passwordHash: null,
    salt: null,
    credits: FREE_CREDITS,
    tier: "free",
    autoRecharge: false,
    isGuest: false,
  });

  return signInResponse(user);
}
