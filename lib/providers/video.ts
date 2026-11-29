import { fal } from "@fal-ai/client";
import { cinematicArtUrl } from "@/lib/art";
import { ASPECT_DIMENSIONS } from "@/lib/prompt";
import { isUsableMedia, pollinationsImageUrl } from "@/lib/providers/image";
import { saveMediaBuffer } from "@/lib/storage";
import type { AspectRatio, CameraMovement, GenerationMode } from "@/lib/types";

export interface VideoFileResult {
  kind: "file";
  url: string;
  provider: "fal" | "huggingface";
  model: string;
  duration: number;
  width: number;
  height: number;
  keyframes: string[];
}

export interface VideoCanvasResult {
  kind: "canvas";
  url: null;
  provider: "pollinations-keyframes" | "procedural-keyframes";
  model: string;
  duration: number;
  width: number;
  height: number;
  camera: CameraMovement;
  keyframes: string[];
  audio: boolean;
}

export type VideoGenerationResult = VideoFileResult | VideoCanvasResult;

interface VideoInput {
  prompt: string;
  mode: GenerationMode;
  aspect: AspectRatio;
  camera: CameraMovement;
  sourceImage?: string;
}

function aspectForFal(aspect: AspectRatio): string {
  return aspect;
}

function extractUrl(value: unknown): string | null {
  if (typeof value === "string" && /^https?:\/\//.test(value)) return value;
  if (value && typeof value === "object") {
    const record = value as Record<string, unknown>;
    for (const key of ["url", "video", "output", "video_url"]) {
      const found = extractUrl(record[key]);
      if (found) return found;
    }
  }
  return null;
}

async function generateWithFal(input: VideoInput): Promise<string | null> {
  if (!process.env.FAL_KEY) return null;
  try {
    fal.config({ credentials: process.env.FAL_KEY });
    if (input.mode === "image-to-video" && input.sourceImage) {
      const result = await fal.subscribe("fal-ai/ltx-video/image-to-video", {
        input: {
          prompt: input.prompt,
          image_url: input.sourceImage,
        },
        logs: false,
      });
      return extractUrl(result.data) ?? extractUrl(result);
    }
    const result = await fal.subscribe("fal-ai/wan-t2v", {
      input: {
        prompt: input.prompt,
        aspect_ratio: aspectForFal(input.aspect),
        num_frames: 81,
        fps: 24,
      },
      logs: false,
    });
    return extractUrl(result.data) ?? extractUrl(result);
  } catch {
    return null;
  }
}

async function generateWithHuggingFace(input: VideoInput): Promise<string | null> {
  if (!process.env.HF_TOKEN) return null;
  const models = [
    "Wan-AI/Wan2.1-T2V-1.3B",
    "Lightricks/LTX-Video",
  ];
  for (const model of models) {
    try {
      const response = await fetch(
        `https://router.huggingface.co/hf-inference/models/${model}`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${process.env.HF_TOKEN}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ inputs: input.prompt }),
          signal: AbortSignal.timeout(20000),
        },
      );
      if (!response.ok) continue;
      const contentType = response.headers.get("content-type") ?? "";
      if (contentType.includes("application/json")) {
        const payload = (await response.json()) as unknown;
        const url = extractUrl(payload);
        if (url) return url;
        continue;
      }
      const buffer = new Uint8Array(await response.arrayBuffer());
      if (buffer.byteLength === 0) continue;
      const extension = contentType.includes("webm") ? "webm" : "mp4";
      const saved = await saveMediaBuffer(buffer, extension);
      if (saved) return saved;
    } catch {
      continue;
    }
  }
  return null;
}

async function generateKeyframes(input: VideoInput): Promise<{ frames: string[]; provider: "pollinations-keyframes" | "procedural-keyframes" }> {
  const { width, height } = ASPECT_DIMENSIONS[input.aspect];
  const total = 4;
  const seed = Math.floor(Math.random() * 999999);
  const candidate = pollinationsImageUrl(input.prompt, width, height, seed);
  const aiFrame = (await isUsableMedia(candidate)) ? candidate : null;
  const frames = Array.from({ length: total }, (_, index) =>
    index === 0 && aiFrame
      ? aiFrame
      : cinematicArtUrl(`${input.prompt} · frame ${index + 1}`, width, height, seed + index),
  );
  return {
    frames,
    provider: aiFrame ? "pollinations-keyframes" : "procedural-keyframes",
  };
}

export async function generateVideo(input: VideoInput): Promise<VideoGenerationResult> {
  const { width, height } = ASPECT_DIMENSIONS[input.aspect];
  const falUrl = await generateWithFal(input);
  if (falUrl) {
    return {
      kind: "file",
      url: falUrl,
      provider: "fal",
      model: input.mode === "image-to-video" ? "ltx-video/image-to-video" : "wan-t2v",
      duration: 8,
      width,
      height,
      keyframes: [],
    };
  }
  const hfUrl = await generateWithHuggingFace(input);
  if (hfUrl) {
    return {
      kind: "file",
      url: hfUrl,
      provider: "huggingface",
      model: "Wan-AI/Wan2.1-T2V-1.3B",
      duration: 8,
      width,
      height,
      keyframes: [],
    };
  }
  const { frames, provider } = await generateKeyframes(input);
  return {
    kind: "canvas",
    url: null,
    provider,
    model: "cinematic-motion-renderer",
    duration: 8,
    width,
    height,
    camera: input.camera,
    keyframes: frames,
    audio: true,
  };
}
