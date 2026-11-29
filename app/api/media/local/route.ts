import { promises as fs } from "node:fs";
import os from "node:os";
import path from "node:path";
import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { dataDirectory } from "@/lib/db";
import { mimeForFile } from "@/lib/storage";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  const file = request.nextUrl.searchParams.get("file") ?? "";
  if (!/^[a-zA-Z0-9-]+\.(mp4|webm|png|jpe?g|webp)$/i.test(file)) {
    return NextResponse.json({ error: "Invalid file." }, { status: 400 });
  }
  const primaryDir = path.join(await dataDirectory(), "media");
  const fallbackDir = path.join(os.tmpdir(), "black-ghost-data", "media");
  for (const dir of [primaryDir, fallbackDir]) {
    try {
      const bytes = await fs.readFile(path.join(/*turbopackIgnore: true*/ dir, file));
      const headers = new Headers();
      headers.set("Content-Type", mimeForFile(file));
      headers.set("Cache-Control", "private, max-age=3600");
      if (request.nextUrl.searchParams.get("download") === "1") {
        headers.set("Content-Disposition", `attachment; filename="${file}"`);
      }
      return new NextResponse(bytes, { status: 200, headers });
    } catch {
      continue;
    }
  }
  return NextResponse.json({ error: "File not found." }, { status: 404 });
}
