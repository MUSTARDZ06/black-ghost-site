import { randomUUID } from "node:crypto";
import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { setSessionCookie } from "@/lib/auth";
import { adjustCredits, saveMedia } from "@/lib/db";
import { CREDIT_COSTS, planAllowsEditing } from "@/lib/plans";
import { enhancePrompt } from "@/lib/prompt";
import { generateImage } from "@/lib/providers/image";
import { ensureRequestUser } from "@/lib/session";
import {
  ASPECT_RATIOS,
  EDIT_TOOLS,
  type AspectRatio,
  type EditTool,
  type GeneratedMedia,
} from "@/lib/types";

export const runtime = "nodejs";
export const maxDuration = 60;

const EDIT_DIRECTIVES: Record<EditTool, string> = {
  inpaint: "seamless generative inpainting, reconstruct missing regions with matching perspective",
  "cut-extend": "intelligent cinematic cut and natural frame extension, preserve motion continuity",
  "object-removal": "clean object removal, rebuilt background, no artifacts, original lighting preserved",
  "background-replacement": "replaced background with a moody cinematic environment, matched shadows",
  "style-transfer": "luxury monochrome film style transfer, preserved subject identity, 35mm grain",
  "upscale-4k": "4K upscale, crisp detail recovery, sharp edges, cinematic sharpening",
};

export async function POST(request: NextRequest) {
  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  const prompt = String(body.prompt ?? "").trim().slice(0, 2200);
  const tool = String(body.tool ?? "") as EditTool;
  const aspect = (ASPECT_RATIOS as readonly string[]).includes(String(body.aspect))
    ? (String(body.aspect) as AspectRatio)
    : "16:9";

  if (!EDIT_TOOLS.includes(tool)) {
    return NextResponse.json({ error: "Choose a valid editing tool." }, { status: 400 });
  }
  if (!prompt) {
    return NextResponse.json({ error: "Describe the edit you want." }, { status: 400 });
  }

  const { user, token } = await ensureRequestUser(request);
  if (!planAllowsEditing(user.tier)) {
    const response = NextResponse.json(
      { error: "AI Editing is available on Ghost Pro, Ghost Studio, and Ghost Enterprise." },
      { status: 403 },
    );
    if (token) setSessionCookie(response, token);
    return response;
  }
  if (user.credits < CREDIT_COSTS.edit) {
    const response = NextResponse.json({ error: "Not enough credits for an AI edit." }, { status: 402 });
    if (token) setSessionCookie(response, token);
    return response;
  }

  const source = typeof body.sourceImage === "string" ? body.sourceImage.slice(0, 500) : "";
  const enhancedPrompt = enhancePrompt(
    `${prompt}. ${EDIT_DIRECTIVES[tool]}${source ? `. Source frame: ${source}` : ""}`,
    { director: "cinematic-4k", camera: "static-tripod", aspect, mode: "text-to-image" },
  );
  const result = await generateImage(enhancedPrompt, aspect);

  let credits: number;
  try {
    credits = await adjustCredits(user.id, -CREDIT_COSTS.edit, "ai edit");
  } catch {
    const response = NextResponse.json({ error: "Not enough credits for an AI edit." }, { status: 402 });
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
    director: "cinematic-4k",
    camera: "static-tripod",
    aspect,
    provider: `${result.provider}:${result.model}`,
    url: result.url,
    keyframes: [],
    creditsCost: CREDIT_COSTS.edit,
    renderMode: "file",
    duration: 0,
    editTool: tool,
    width: result.width,
    height: result.height,
    createdAt: new Date().toISOString(),
  };
  await saveMedia(media);

  const response = NextResponse.json({ media, credits, enhancedPrompt });
  if (token) setSessionCookie(response, token);
  return response;
}
