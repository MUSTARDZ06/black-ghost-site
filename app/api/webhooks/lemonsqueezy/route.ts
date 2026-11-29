import { createHmac, timingSafeEqual } from "node:crypto";
import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { adjustCredits, findUserByEmail, setUserTier } from "@/lib/db";
import { findPlan } from "@/lib/plans";

export const runtime = "nodejs";

function verifySignature(raw: string, signature: string | null, secret: string): boolean {
  if (!signature) return false;
  const expected = createHmac("sha256", secret).update(raw).digest("hex");
  const a = Buffer.from(signature);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function POST(request: NextRequest) {
  const raw = await request.text();
  const secret = process.env.LEMONSQUEEZY_WEBHOOK_SECRET;
  if (secret && !verifySignature(raw, request.headers.get("x-signature"), secret)) {
    return NextResponse.json({ error: "Invalid signature." }, { status: 401 });
  }

  let event: Record<string, unknown>;
  try {
    event = JSON.parse(raw) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid payload." }, { status: 400 });
  }

  const meta = (event.meta ?? {}) as Record<string, unknown>;
  const eventName = String(meta.event_name ?? "");
  if (eventName !== "order_created" && eventName !== "subscription_created") {
    return NextResponse.json({ received: true, ignored: true });
  }

  const data = (event.data ?? {}) as Record<string, unknown>;
  const attributes = (data.attributes ?? {}) as Record<string, unknown>;
  const custom = (attributes.custom_data ?? {}) as Record<string, unknown>;
  const planId = String(custom.planId ?? "");
  const plan = findPlan(planId);
  const email = String(custom.email ?? attributes.user_email ?? "").toLowerCase();

  if (plan && email) {
    const user = await findUserByEmail(email);
    if (user) {
      await setUserTier(user.id, plan.tier);
      await adjustCredits(user.id, plan.credits, `webhook:${plan.id}`);
    }
  }

  return NextResponse.json({ received: true, credited: Boolean(plan && email) });
}
