import { createHmac, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { promises as fs } from "node:fs";
import path from "node:path";
import { NextResponse } from "next/server";
import { dataDirectory } from "@/lib/db";

export const SESSION_COOKIE = "bg_session";
const SESSION_DAYS = 30;

export interface PasswordRecord {
  salt: string;
  hash: string;
}

export function hashPassword(password: string, salt?: string): PasswordRecord {
  const resolvedSalt = salt ?? randomBytes(16).toString("hex");
  return {
    salt: resolvedSalt,
    hash: scryptSync(password, resolvedSalt, 64).toString("hex"),
  };
}

export function verifyPassword(password: string, salt: string, expected: string): boolean {
  const actual = scryptSync(password, salt, 64);
  const target = Buffer.from(expected, "hex");
  return actual.length === target.length && timingSafeEqual(actual, target);
}

async function sessionSecret(): Promise<string> {
  if (process.env.SESSION_SECRET) return process.env.SESSION_SECRET;
  const dir = await dataDirectory();
  const file = path.join(dir, "session-secret");
  try {
    return (await fs.readFile(file, "utf8")).trim();
  } catch {
    const secret = randomBytes(32).toString("hex");
    try {
      await fs.writeFile(file, secret, "utf8");
      return secret;
    } catch {
      return secret;
    }
  }
}

export async function signSession(userId: string): Promise<string> {
  const expires = Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000;
  const payload = `${userId}.${expires}`;
  const signature = createHmac("sha256", await sessionSecret())
    .update(payload)
    .digest("base64url");
  return `${userId}.${expires}.${signature}`;
}

export async function verifySession(token: string | undefined): Promise<string | null> {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  const [userId, expiresRaw, signature] = parts;
  const expires = Number(expiresRaw);
  if (!Number.isFinite(expires) || expires < Date.now()) return null;
  const expected = createHmac("sha256", await sessionSecret())
    .update(`${userId}.${expiresRaw}`)
    .digest("base64url");
  const a = Buffer.from(signature);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  return userId;
}

export function setSessionCookie(response: NextResponse, token: string): void {
  response.cookies.set({
    name: SESSION_COOKIE,
    value: token,
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_DAYS * 24 * 60 * 60,
  });
}

export function clearSessionCookie(response: NextResponse): void {
  response.cookies.set({
    name: SESSION_COOKIE,
    value: "",
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
}
