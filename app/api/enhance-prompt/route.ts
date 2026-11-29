import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { enhancePrompt } from "@/lib/prompt";
import {
  ASPECT_RATIOS,
  CAMERA_MOVEMENTS,
  DIRECTOR_PRESETS,
  type AspectRatio,
  type CameraMovement,
  type DirectorPreset,
  type GenerationMode,
} from "@/lib/types";

export const runtime = "nodejs";

function pick<T extends string>(value: unknown, allowed: readonly T[], fallback: T): T {
  return allowed.includes(value as T) ? (value as T) : fallback;
}

export async function POST(request: NextRequest) {
  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  const prompt = String(body.prompt ?? "").trim().slice(0, 2200);
  const aspect = pick(body.aspect, ASPECT_RATIOS, "16:9") as AspectRatio;
  const director = pick(body.director, DIRECTOR_PRESETS, "cinematic-4k") as DirectorPreset;
  const camera = pick(body.camera, CAMERA_MOVEMENTS, "slow-dolly-in") as CameraMovement;
  const mode = pick(body.mode, ["text-to-video", "image-to-video", "text-to-image"] as const, "text-to-video") as GenerationMode;
  const enhancedPrompt = enhancePrompt(prompt, { aspect, director, camera, mode });
  return NextResponse.json({ enhancedPrompt, director, camera, aspect, mode });
}
