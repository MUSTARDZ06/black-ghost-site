import type {
  AspectRatio,
  CameraMovement,
  DirectorPreset,
  GenerationMode,
} from "@/lib/types";

export const ASPECT_DIMENSIONS: Record<AspectRatio, { width: number; height: number }> = {
  "16:9": { width: 1280, height: 720 },
  "9:16": { width: 720, height: 1280 },
  "1:1": { width: 1024, height: 1024 },
};

export const DIRECTOR_DETAILS: Record<
  DirectorPreset,
  { label: string; description: string; tags: string[] }
> = {
  "cinematic-4k": {
    label: "Cinematic 4K",
    description: "Polished, high-end film language",
    tags: [
      "shot on 35mm anamorphic lens",
      "moody studio lighting",
      "volumetric fog",
      "8k photorealistic",
      "film grain",
      "monochrome high contrast grade",
    ],
  },
  "dark-fantasy": {
    label: "Dark Fantasy",
    description: "Gothic atmosphere and practical shadows",
    tags: [
      "dark fantasy atmosphere",
      "chiaroscuro lighting",
      "ancient stone architecture",
      "smoke and embers",
      "ornate costume design",
      "8k photorealistic",
    ],
  },
  "anime-3d": {
    label: "Anime & 3D",
    description: "Stylized frames with dimensional depth",
    tags: [
      "highly detailed anime style",
      "3d render aesthetic",
      "cinematic cel shading",
      "silver rim light",
      "depth of field",
      "painterly background",
    ],
  },
  documentary: {
    label: "Documentary",
    description: "Observational, natural, unscripted",
    tags: [
      "documentary photography",
      "natural available light",
      "handheld realism",
      "environmental portrait",
      "subtle grain",
      "authentic textures",
    ],
  },
  "commercial-ad": {
    label: "Commercial Ad",
    description: "Clean, premium product storytelling",
    tags: [
      "premium commercial lighting",
      "studio product photography",
      "glossy reflections",
      "clean minimal composition",
      "high key highlights",
      "8k photorealistic",
    ],
  },
};

export const CAMERA_DETAILS: Record<CameraMovement, { label: string; tags: string[] }> = {
  "slow-dolly-in": {
    label: "Slow Dolly In",
    tags: ["slow dolly camera motion", "gradual push in", "smooth stabilized movement"],
  },
  orbit: {
    label: "Orbit",
    tags: ["slow orbital camera motion", "cinematic parallax", "360 degree reveal"],
  },
  "drone-pan": {
    label: "Drone Pan",
    tags: ["drone pan", "aerial establishing shot", "wide cinematic sweep"],
  },
  "static-tripod": {
    label: "Static Tripod",
    tags: ["locked off tripod", "static composition", "subtle atmospheric motion"],
  },
};

export interface EnhanceOptions {
  director: DirectorPreset;
  camera: CameraMovement;
  aspect: AspectRatio;
  mode: GenerationMode;
}

export function enhancePrompt(prompt: string, options: EnhanceOptions): string {
  const subject = prompt.trim().replace(/\s+/g, " ") ||
    "a solitary ghost silhouette drifting through a rain-soaked neon city at midnight";
  const director = DIRECTOR_DETAILS[options.director] ?? DIRECTOR_DETAILS["cinematic-4k"];
  const camera = CAMERA_DETAILS[options.camera] ?? CAMERA_DETAILS["slow-dolly-in"];
  const composition =
    options.mode === "text-to-image"
      ? `single frame composition framed for ${options.aspect}`
      : `continuous ${options.aspect} motion sequence framed for ${options.aspect}`;
  const tokens = [
    subject,
    ...director.tags,
    ...camera.tags,
    composition,
    "cinematic contrast",
    "sharp subject separation",
  ];
  return `${tokens.join(", ")}.`;
}
