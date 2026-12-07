import { createHmac, timingSafeEqual } from "node:crypto";

export const HQ_SESSION_COOKIE = "bg_founders_unlocked_server";
export const HQ_SESSION_TTL_SECONDS = 12 * 60 * 60;

export function hqOwnerSecret(): string {
  return process.env.HQ_PASSCODE || process.env.GHOST_OWNER_PASSCODE || process.env.GHOST_CALL_SECRET || "";
}

export function hqSessionToken(secret: string): string {
  return createHmac("sha256", secret).update("black-ghost-hq-session-v1").digest("hex");
}

export function secureEqual(left: string, right: string): boolean {
  const a = Buffer.from(left);
  const b = Buffer.from(right);
  return a.length === b.length && timingSafeEqual(a, b);
}

export function hqSessionCookie(secret: string): { name: string; value: string; httpOnly: boolean; sameSite: "lax"; secure: boolean; path: string; maxAge: number } {
  return {
    name: HQ_SESSION_COOKIE,
    value: hqSessionToken(secret),
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: HQ_SESSION_TTL_SECONDS,
  };
}
