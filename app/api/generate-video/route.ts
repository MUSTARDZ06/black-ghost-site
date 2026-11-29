import { randomUUID } from "node:crypto";
import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { setSessionCookie } from "@/lib/auth";
import { adjustCredits, saveMedia } from "@/lib/db";
import { CREDIT_COSTS } from "@/lib/plans";
import { ASPECT_DIMENSIONS, enhancePrompt } from "@/lib/prompt";
import { pollinationsImageUrl } from "@/lib/providers/image";
import { generateVideo } from "@/lib/providers/video";
import { ensureRequestUser } from "@/lib/session";
import {
  ASPECT_RATIOS,
  CAMERA_MOVEMENTS,
  DIRECTOR_PRESETS,
  type AspectRatio,
  type CameraMovement,
  type DirectorPreset,
  type GeneratedMedia,
  type GenerationMode,
} from "@/lib/types";

export const runtime = "nodejs";
export const maxDuration = 120;

function pick<T extends string>(value: unknown, allowed: readonly T[], fallback: T): T {
  return allowed.includes(value as T) ? (value as T) : fallback;
}

function safeSource(value: unknown, prompt: string, aspect: AspectRatio): string {
  if (typeof value === "string") {
    if (/^https?:\/\//i.test(value) || value.startsWith("/api/media/") || value.startsWith("data:image/")) {
      return value.slice(0, 4000);
    }
  }
  const { width, height } = ASPECT_DIMENSIONS[aspect];
  return pollinationsImageUrl(prompt, width, height, Math.floor(Math.random() * 999999));
}

export async function POST(request: NextRequest) {
  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  const prompt = String(body.prompt ?? "").trim().slice(0, 2200);
  if (!prompt) {
    return NextResponse.json({ error: "Describe the video you want to create." }, { status: 400 });
  }

  const aspect = pick(body.aspect, ASPECT_RATIOS, "16:9") as AspectRatio;
  const director = pick(body.director, DIRECTOR_PRESETS, "cinematic-4k") as DirectorPreset;
  const camera = pick(body.camera, CAMERA_MOVEMENTS, "slow-dolly-in") as CameraMovement;
  const mode = pick(body.mode, ["text-to-video", "image-to-video"] as const, "text-to-video") as GenerationMode;
  const enhancedPrompt = enhancePrompt(prompt, { aspect, director, camera, mode });

  const { user, token } = await ensureRequestUser(request);
  if (user.credits < CREDIT_COSTS.video) {
    const response = NextResponse.json({ error: "Not enough credits for a video." }, { status: 402 });
    if (token) setSessionCookie(response, token);
    return response;
  }

  const video = await generateVideo({
    prompt: enhancedPrompt,
    mode,
    aspect,
    camera,
    sourceImage: safeSource(body.sourceImage, enhancedPrompt, aspect),
  });

  let credits: number;
  try {
    credits = await adjustCredits(user.id, -CREDIT_COSTS.video, "video generation");
  } catch {
    const response = NextResponse.json({ error: "Not enough credits for a video." }, { status: 402 });
    if (token) setSessionCookie(response, token);
    return response;
  }

  const media: GeneratedMedia = {
    id: randomUUID(),
    userId: user.id,
    kind: "video",
    mode,
    prompt,
    enhancedPrompt,
    director,
    camera,
    aspect,
    provider: `${video.provider}:${video.model}`,
    url: video.url,
    keyframes: video.keyframes,
    creditsCost: CREDIT_COSTS.video,
    renderMode: video.kind,
    duration: video.duration,
    width: video.width,
    height: video.height,
    createdAt: new Date().toISOString(),
  };
  await saveMedia(media);

  const response = NextResponse.json({ media, credits, enhancedPrompt });
  if (token) setSessionCookie(response, token);
  return response;
}
