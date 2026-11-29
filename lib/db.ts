import { randomUUID } from "node:crypto";
import { promises as fs } from "node:fs";
import os from "node:os";
import path from "node:path";
import type { PlanTier } from "@/lib/plans";
import type { CreditTransaction, Database, GeneratedMedia, User } from "@/lib/types";

const PRIMARY_DIR = process.env.BLACK_GHOST_DATA_DIR || path.join(process.cwd(), ".data");
const FALLBACK_DIR = path.join(os.tmpdir(), "black-ghost-data");
const DB_FILE = "black-ghost.json";

let activeDir = PRIMARY_DIR;
let cache: Database | null = null;
let queue: Promise<unknown> = Promise.resolve();

function emptyDatabase(): Database {
  return { version: 1, users: [], media: [], transactions: [] };
}

function normalizeUser(user: User): User {
  return {
    ...user,
    tier: (user.tier ?? "free") as PlanTier,
    autoRecharge: user.autoRecharge ?? false,
  };
}

async function writeDatabase(data: Database): Promise<void> {
  const payload = `${JSON.stringify(data, null, 2)}\n`;
  for (const dir of [activeDir, FALLBACK_DIR]) {
    try {
      await fs.mkdir(dir, { recursive: true });
      await fs.writeFile(path.join(dir, DB_FILE), payload, "utf8");
      activeDir = dir;
      return;
    } catch {
      continue;
    }
  }
}

async function loadDatabase(): Promise<Database> {
  if (cache) return cache;
  for (const dir of [activeDir, FALLBACK_DIR]) {
    try {
      const raw = await fs.readFile(path.join(dir, DB_FILE), "utf8");
      const parsed = JSON.parse(raw) as Database;
      if (parsed && Array.isArray(parsed.users)) {
        cache = {
          version: 1,
          users: parsed.users.map(normalizeUser),
          media: Array.isArray(parsed.media) ? parsed.media : [],
          transactions: Array.isArray(parsed.transactions) ? parsed.transactions : [],
        };
        activeDir = dir;
        return cache;
      }
    } catch {
      continue;
    }
  }
  cache = emptyDatabase();
  await writeDatabase(cache);
  return cache;
}

export async function readDatabase(): Promise<Database> {
  const run = queue.then(async () => {
    const db = await loadDatabase();
    return structuredClone(db);
  });
  queue = run.then(
    () => undefined,
    () => undefined,
  );
  return run as Promise<Database>;
}

export async function mutateDatabase<T>(mutation: (db: Database) => T): Promise<T> {
  const run = queue.then(async () => {
    const db = await loadDatabase();
    const result = mutation(db);
    await writeDatabase(db);
    return result;
  });
  queue = run.then(
    () => undefined,
    () => undefined,
  );
  return run;
}

export async function createUser(
  input: Pick<User, "email" | "name" | "passwordHash" | "salt" | "credits" | "isGuest"> &
    Partial<Pick<User, "tier" | "autoRecharge">>,
): Promise<User> {
  return mutateDatabase((db) => {
    const user: User = normalizeUser({
      id: randomUUID(),
      email: input.email,
      name: input.name,
      passwordHash: input.passwordHash,
      salt: input.salt,
      credits: input.credits,
      tier: input.tier ?? "free",
      autoRecharge: input.autoRecharge ?? false,
      isGuest: input.isGuest,
      createdAt: new Date().toISOString(),
    });
    db.users.push(user);
    return structuredClone(user);
  });
}

export async function findUserByEmail(email: string): Promise<User | null> {
  const db = await readDatabase();
  return db.users.find((user) => user.email?.toLowerCase() === email.toLowerCase()) ?? null;
}

export async function findUserById(id: string): Promise<User | null> {
  const db = await readDatabase();
  return db.users.find((user) => user.id === id) ?? null;
}

export async function adjustCredits(
  userId: string,
  amount: number,
  reason: string,
  allowOverdraw = false,
): Promise<number> {
  return mutateDatabase((db) => {
    const user = db.users.find((entry) => entry.id === userId);
    if (!user) throw new Error("User not found");
    if (!allowOverdraw && user.credits + amount < 0) {
      throw new Error("Insufficient credits");
    }
    user.credits = Math.max(0, user.credits + amount);
    const transaction: CreditTransaction = {
      id: randomUUID(),
      userId,
      amount,
      reason,
      createdAt: new Date().toISOString(),
    };
    db.transactions.push(transaction);
    return user.credits;
  });
}

export async function setUserTier(userId: string, tier: PlanTier): Promise<User> {
  return mutateDatabase((db) => {
    const user = db.users.find((entry) => entry.id === userId);
    if (!user) throw new Error("User not found");
    user.tier = tier;
    return structuredClone(user);
  });
}

export async function setAutoRecharge(userId: string, enabled: boolean): Promise<boolean> {
  return mutateDatabase((db) => {
    const user = db.users.find((entry) => entry.id === userId);
    if (!user) throw new Error("User not found");
    user.autoRecharge = enabled;
    return enabled;
  });
}

export async function saveMedia(media: GeneratedMedia): Promise<GeneratedMedia> {
  return mutateDatabase((db) => {
    db.media.unshift(structuredClone(media));
    if (db.media.length > 500) db.media.length = 500;
    return structuredClone(media);
  });
}

export async function listMedia(userId: string): Promise<GeneratedMedia[]> {
  const db = await readDatabase();
  return db.media.filter((item) => item.userId === userId).slice(0, 60);
}

export async function getMedia(id: string): Promise<GeneratedMedia | null> {
  const db = await readDatabase();
  return db.media.find((item) => item.id === id) ?? null;
}

export async function listTransactions(userId: string): Promise<CreditTransaction[]> {
  const db = await readDatabase();
  return db.transactions
    .filter((item) => item.userId === userId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, 50);
}

export async function dataDirectory(): Promise<string> {
  await loadDatabase();
  return activeDir;
}
