import { randomUUID } from "node:crypto";
import { promises as fs } from "node:fs";
import os from "node:os";
import path from "node:path";
import { dataDirectory } from "@/lib/db";

const MIME_TYPES: Record<string, string> = {
  mp4: "video/mp4",
  webm: "video/webm",
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  webp: "image/webp",
};

export function mimeForFile(name: string): string {
  const ext = name.split(".").pop()?.toLowerCase() ?? "";
  return MIME_TYPES[ext] ?? "application/octet-stream";
}

export async function saveMediaBuffer(
  data: Uint8Array,
  extension: string,
): Promise<string | null> {
  const safeExtension = extension.replace(/[^a-z0-9]/gi, "").toLowerCase() || "bin";
  const name = `${randomUUID()}.${safeExtension}`;
  const primaryDir = path.join(await dataDirectory(), "media");
  const fallbackDir = path.join(os.tmpdir(), "black-ghost-data", "media");
  for (const dir of [primaryDir, fallbackDir]) {
    try {
      await fs.mkdir(dir, { recursive: true });
      await fs.writeFile(path.join(/*turbopackIgnore: true*/ dir, name), data);
      return `/api/media/local?file=${encodeURIComponent(name)}`;
    } catch {
      continue;
    }
  }
  return null;
}
