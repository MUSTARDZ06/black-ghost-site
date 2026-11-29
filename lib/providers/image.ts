import { fal } from "@fal-ai/client";
import { cinematicArtUrl } from "@/lib/art";
import { ASPECT_DIMENSIONS } from "@/lib/prompt";
import type { AspectRatio } from "@/lib/types";

export interface ImageGenerationResult {
  url: string;
  provider: "fal" | "pollinations" | "procedural";
  model: string;
  width: number;
  height: number;
}

export function pollinationsImageUrl(
  prompt: string,
  width: number,
  height: number,
  seed: number,
): string {
  const encoded = encodeURIComponent(prompt);
  return `https://image.pollinations.ai/prompt/${encoded}?width=${width}&height=${height}&seed=${seed}&model=flux&nologo=true`;
}

function falImageSize(aspect: AspectRatio): { width: number; height: number } {
  const size = ASPECT_DIMENSIONS[aspect];
  return { width: Math.min(size.width, 1024), height: Math.min(size.height, 1024) };
}

export async function isUsableMedia(url: string): Promise<boolean> {
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(15000) });
    if (!response.ok) return false;
    const contentType = response.headers.get("content-type") ?? "";
    if (!contentType.startsWith("image/")) return false;
    await response.arrayBuffer();
    return true;
  } catch {
    return false;
  }
}

async function generateWithFal(prompt: string, aspect: AspectRatio): Promise<string | null> {
  if (!process.env.FAL_KEY) return null;
  try {
    fal.config({ credentials: process.env.FAL_KEY });
    const result = await fal.subscribe("fal-ai/flux/schnell", {
      input: {
        prompt,
        image_size: falImageSize(aspect),
        num_images: 1,
        enable_safety_checker: false,
        output_format: "jpeg",
      },
      logs: false,
    });
    const url = result.data?.images?.[0]?.url;
    return typeof url === "string" && url.length > 0 ? url : null;
  } catch {
    return null;
  }
}

export async function generateImage(
  prompt: string,
  aspect: AspectRatio,
): Promise<ImageGenerationResult> {
  const { width, height } = ASPECT_DIMENSIONS[aspect];
  const seed = Math.floor(Math.random() * 999999);

  const falUrl = await generateWithFal(prompt, aspect);
  if (falUrl && (await isUsableMedia(falUrl))) {
    return { url: falUrl, provider: "fal", model: "flux/schnell", width, height };
  }

  const pollinationsUrl = pollinationsImageUrl(prompt, width, height, seed);
  if (await isUsableMedia(pollinationsUrl)) {
    return { url: pollinationsUrl, provider: "pollinations", model: "flux", width, height };
  }

  return {
    url: cinematicArtUrl(prompt, width, height, seed),
    provider: "procedural",
    model: "cinematic-renderer",
    width,
    height,
  };
}
