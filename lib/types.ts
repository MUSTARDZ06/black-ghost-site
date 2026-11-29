import type { PlanTier } from "@/lib/plans";

export type { PlanTier } from "@/lib/plans";

export const GENERATION_MODES = ["text-to-video", "image-to-video", "text-to-image"] as const;
export type GenerationMode = (typeof GENERATION_MODES)[number];

export const ASPECT_RATIOS = ["16:9", "9:16", "1:1"] as const;
export type AspectRatio = (typeof ASPECT_RATIOS)[number];

export const CAMERA_MOVEMENTS = ["slow-dolly-in", "orbit", "drone-pan", "static-tripod"] as const;
export type CameraMovement = (typeof CAMERA_MOVEMENTS)[number];

export const DIRECTOR_PRESETS = [
  "cinematic-4k",
  "dark-fantasy",
  "anime-3d",
  "documentary",
  "commercial-ad",
] as const;
export type DirectorPreset = (typeof DIRECTOR_PRESETS)[number];

export const EDIT_TOOLS = [
  "inpaint",
  "cut-extend",
  "object-removal",
  "background-replacement",
  "style-transfer",
  "upscale-4k",
] as const;
export type EditTool = (typeof EDIT_TOOLS)[number];

export interface User {
  id: string;
  email: string | null;
  name: string;
  passwordHash: string | null;
  salt: string | null;
  credits: number;
  tier: PlanTier;
  autoRecharge: boolean;
  isGuest: boolean;
  createdAt: string;
}

export type PublicUser = Pick<
  User,
  "id" | "email" | "name" | "credits" | "tier" | "autoRecharge" | "isGuest" | "createdAt"
>;

export type MediaKind = "image" | "video";

export interface GeneratedMedia {
  id: string;
  userId: string;
  kind: MediaKind;
  mode: GenerationMode;
  prompt: string;
  enhancedPrompt: string;
  director: DirectorPreset;
  camera: CameraMovement;
  aspect: AspectRatio;
  provider: string;
  url: string | null;
  keyframes: string[];
  creditsCost: number;
  renderMode: "file" | "canvas";
  duration: number;
  editTool?: EditTool;
  width?: number;
  height?: number;
  createdAt: string;
}

export interface CreditTransaction {
  id: string;
  userId: string;
  amount: number;
  reason: string;
  createdAt: string;
}

export interface Database {
  version: 1;
  users: User[];
  media: GeneratedMedia[];
  transactions: CreditTransaction[];
}

export function toPublicUser(user: User): PublicUser {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    credits: user.credits,
    tier: user.tier,
    autoRecharge: user.autoRecharge,
    isGuest: user.isGuest,
    createdAt: user.createdAt,
  };
}
