export const PLAN_TIERS = ["free", "starter", "creator", "pro", "studio", "enterprise"] as const;
export type PlanTier = (typeof PLAN_TIERS)[number];

export interface Plan {
  id: string;
  tier: PlanTier;
  name: string;
  price: number;
  yearlyPrice: number;
  credits: number;
  tagline: string;
  features: string[];
  popular?: boolean;
  editing: boolean;
  raw8k?: boolean;
  apiAccess?: boolean;
}

export const FREE_CREDITS = 100;

export const CREDIT_COSTS = {
  image: 5,
  video: 40,
  edit: 15,
} as const;

export const PLANS: Plan[] = [
  {
    id: "ghost-starter",
    tier: "starter",
    name: "Ghost Starter",
    price: 29,
    yearlyPrice: 24,
    credits: 500,
    tagline: "For the first spark of an idea.",
    features: ["500 credits", "Standard generation queue", "HD downloads", "Full commercial license"],
    editing: false,
  },
  {
    id: "ghost-creator",
    tier: "creator",
    name: "Ghost Creator",
    price: 49,
    yearlyPrice: 44,
    credits: 1100,
    tagline: "For creators shipping every week.",
    features: ["1,100 credits", "Priority generation queue", "Director presets", "Full commercial license"],
    editing: false,
  },
  {
    id: "ghost-pro",
    tier: "pro",
    name: "Ghost Pro",
    price: 99,
    yearlyPrice: 94,
    credits: 2500,
    tagline: "For studios with a pulse.",
    features: ["2,500 credits", "AI Video & Image Editing", "Highest priority queue", "Full commercial license"],
    popular: true,
    editing: true,
  },
  {
    id: "ghost-studio",
    tier: "studio",
    name: "Ghost Studio",
    price: 149,
    yearlyPrice: 144,
    credits: 4200,
    tagline: "For teams building worlds.",
    features: ["4,200 credits", "AI Editing + 8K RAW", "Team workspace ready", "Batch generation"],
    editing: true,
    raw8k: true,
  },
  {
    id: "ghost-enterprise",
    tier: "enterprise",
    name: "Ghost Enterprise",
    price: 399,
    yearlyPrice: 394,
    credits: 12500,
    tagline: "For limitless cinematic output.",
    features: ["12,500 credits", "Unlimited AI Editing", "API Access", "Dedicated capacity"],
    editing: true,
    raw8k: true,
    apiAccess: true,
  },
];

export const TOP_UP_PACKS = [
  { id: "pack-spark", name: "Spark", credits: 250, price: 9 },
  { id: "pack-studio", name: "Studio", credits: 1000, price: 29 },
  { id: "pack-atlas", name: "Atlas", credits: 5000, price: 99 },
] as const;

export function findPlan(id: string): Plan | undefined {
  return PLANS.find((plan) => plan.id === id);
}

export function findPlanByTier(tier: PlanTier): Plan | undefined {
  return PLANS.find((plan) => plan.tier === tier);
}

export function planAllowsEditing(tier: PlanTier): boolean {
  return tier === "pro" || tier === "studio" || tier === "enterprise";
}

export function isPlanTier(value: unknown): value is PlanTier {
  return typeof value === "string" && (PLAN_TIERS as readonly string[]).includes(value);
}
