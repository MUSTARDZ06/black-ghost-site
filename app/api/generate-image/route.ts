import { randomUUID } from "node:crypto";
import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { adjustCredits, saveMedia } from "@/lib/db";
import { enhancePrompt } from "@/lib/prompt";
import { generateImage } from "@/lib/providers/image";
import { setSessionCookie } from "@/lib/auth";
import { ensureRequestUser } from "@/lib/session";
import {
  ASPECT_RATIOS,
  CAMERA_MOVEMENTS,
  DIRECTOR_PRESETS,
  type AspectRatio,
  type CameraMovement,
  type DirectorPreset,
  type GeneratedMedia,
} from "@/lib/types";

export const runtime = "nodejs";
export const maxDuration = 60;

function pick<T extends string>(value: unknown, allowed: readonly T[], fallback: T): T {
  return allowed.includes(value as T) ? (value as T) : fallback;
}

export async function POST(request: NextRequest) {
  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  const prompt = String(body.prompt ?? "").trim().slice(0, 2200);
  if (!prompt) {
    return NextResponse.json({ error: "Describe the image you want to create." }, { status: 400 });
  }

  const aspect = pick(body.aspect, ASPECT_RATIOS, "16:9");
  const director = pick(body.director, DIRECTOR_PRESETS, "cinematic-4k");
  const camera = pick(body.camera, CAMERA_MOVEMENTS, "slow-dolly-in") as CameraMovement;
  const enhancedPrompt = enhancePrompt(prompt, {
    aspect: aspect as AspectRatio,
    director: director as DirectorPreset,
    camera,
    mode: "text-to-image",
  });

  const { user, token } = await ensureRequestUser(request);
  if (user.credits < 5) {
    const response = NextResponse.json({ error: "Not enough credits for an image." }, { status: 402 });
    if (token) setSessionCookie(response, token);
    return response;
  }

  let image;
  try {
    image = await generateImage(enhancedPrompt, aspect as AspectRatio);
  } catch {
    const response = NextResponse.json({ error: "Image generation is unavailable. Try again." }, { status: 502 });
    if (token) setSessionCookie(response, token);
    return response;
  }

  let credits: number;
  try {
    credits = await adjustCredits(user.id, -5, "image generation");
  } catch {
    const response = NextResponse.json({ error: "Not enough credits for an image." }, { status: 402 });
    if (token) setSessionCookie(response, token);
    return response;
  }

  const media: GeneratedMedia = {
    id: randomUUID(),
    userId: user.id,
    kind: "image",
    mode: "text-to-image",
    prompt,
    enhancedPrompt,
    director: director as DirectorPreset,
    camera,
    aspect: aspect as AspectRatio,
    provider: `${image.provider}:${image.model}`,
    url: image.url,
    keyframes: [],
    creditsCost: 5,
    renderMode: "file",
    duration: 0,
    width: image.width,
    height: image.height,
    createdAt: new Date().toISOString(),
  };
  await saveMedia(media);

  const response = NextResponse.json({ media, credits, enhancedPrompt });
  if (token) setSessionCookie(response, token);
  return response;
}
