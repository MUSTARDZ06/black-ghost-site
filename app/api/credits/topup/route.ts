import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { setSessionCookie } from "@/lib/auth";
import { adjustCredits, findUserById, setUserTier } from "@/lib/db";
import { findPlan, TOP_UP_PACKS } from "@/lib/plans";
import { ensureRequestUser } from "@/lib/session";
import { toPublicUser } from "@/lib/types";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  const plan = findPlan(String(body.planId ?? ""));
  const pack = TOP_UP_PACKS.find((item) => item.id === String(body.packId ?? ""));
  const requested = Number(body.credits ?? plan?.credits ?? pack?.credits ?? 0);
  const credits = Number.isFinite(requested) ? Math.min(Math.max(Math.floor(requested), 1), 100000) : 0;
  const cycle = body.cycle === "yearly" ? "yearly" : "monthly";

  if (credits === 0) {
    return NextResponse.json({ error: "Choose a plan or credit pack." }, { status: 400 });
  }

  const { user, token } = await ensureRequestUser(request);
  if (plan) await setUserTier(user.id, plan.tier);
  const balance = await adjustCredits(
    user.id,
    credits,
    plan ? `demo subscription:${plan.id}:${cycle}` : pack ? `credit pack:${pack.id}` : "demo top-up",
  );
  const updated = await findUserById(user.id);
  const response = NextResponse.json({
    ok: true,
    credits: balance,
    added: credits,
    plan: plan?.id ?? pack?.id ?? "custom",
    tier: plan?.tier ?? updated?.tier ?? user.tier,
    user: updated ? toPublicUser(updated) : undefined,
  });
  if (token) setSessionCookie(response, token);
  return response;
}
