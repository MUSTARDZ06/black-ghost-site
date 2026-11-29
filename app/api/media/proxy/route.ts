import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

const ALLOWED_HOSTS = [
  "pollinations.ai",
  "fal.media",
  "huggingface.co",
  "cdn.huggingface.co",
];

export async function GET(request: NextRequest) {
  const raw = request.nextUrl.searchParams.get("url") ?? "";
  let target: URL;
  try {
    target = new URL(raw);
  } catch {
    return NextResponse.json({ error: "Invalid media URL." }, { status: 400 });
  }
  if (target.protocol !== "http:" && target.protocol !== "https:") {
    return NextResponse.json({ error: "Unsupported media URL." }, { status: 400 });
  }
  const hostname = target.hostname.toLowerCase();
  if (!ALLOWED_HOSTS.some((host) => hostname === host || hostname.endsWith(`.${host}`))) {
    return NextResponse.json({ error: "Media host is not allowed." }, { status: 403 });
  }

  try {
    const upstream = await fetch(target.toString(), { signal: AbortSignal.timeout(25000) });
    if (!upstream.ok) {
      return NextResponse.json({ error: "Upstream media unavailable." }, { status: 502 });
    }
    const bytes = await upstream.arrayBuffer();
    const headers = new Headers();
    headers.set(
      "Content-Type",
      upstream.headers.get("content-type") || "application/octet-stream",
    );
    headers.set("Cache-Control", "public, max-age=31536000, immutable");
    if (request.nextUrl.searchParams.get("download") === "1") {
      const filename = target.pathname.split("/").pop()?.slice(0, 80) || "black-ghost-media";
      headers.set("Content-Disposition", `attachment; filename="${filename}"`);
    }
    return new NextResponse(bytes, { status: 200, headers });
  } catch {
    return NextResponse.json({ error: "Could not load media." }, { status: 502 });
  }
}
