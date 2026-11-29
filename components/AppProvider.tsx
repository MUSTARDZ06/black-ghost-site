"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { DEFAULT_PLUGINS, type PluginId, type PluginState } from "@/lib/plugins";
import { planAllowsEditing, type Plan, type PlanTier } from "@/lib/plans";
import { FREE_CREDITS } from "@/lib/plans";
import type { PublicUser } from "@/lib/types";

type AuthMode = "signin" | "signup";
export type BillingCycle = "monthly" | "yearly";

interface AppContextValue {
  user: PublicUser | null;
  credits: number;
  planTier: PlanTier;
  canEdit: boolean;
  loading: boolean;
  refresh: () => Promise<void>;
  signOut: () => Promise<void>;
  openAuth: (mode?: AuthMode) => void;
  closeAuth: () => void;
  authMode: AuthMode;
  authOpen: boolean;
  checkoutPlan: Plan | null;
  checkoutCycle: BillingCycle;
  openCheckout: (plan: Plan, cycle?: BillingCycle) => void;
  closeCheckout: () => void;
  ratingOpen: boolean;
  openRating: () => void;
  closeRating: () => void;
  assistantOpen: boolean;
  assistantSeed: string;
  openAssistant: (seed?: string) => void;
  closeAssistant: () => void;
  plugins: PluginState;
  togglePlugin: (id: PluginId) => void;
  notify: (message: string) => void;
  toast: string | null;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<PublicUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState<AuthMode>("signup");
  const [checkoutPlan, setCheckoutPlan] = useState<Plan | null>(null);
  const [checkoutCycle, setCheckoutCycle] = useState<BillingCycle>("monthly");
  const [ratingOpen, setRatingOpen] = useState(false);
  const [assistantOpen, setAssistantOpen] = useState(false);
  const [assistantSeed, setAssistantSeed] = useState("");
  const [plugins, setPlugins] = useState<PluginState>(DEFAULT_PLUGINS);
  const [toast, setToast] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      const response = await fetch("/api/me", { cache: "no-store" });
      const data = (await response.json()) as { user?: PublicUser };
      if (data.user) setUser(data.user);
    } catch {
      setUser((current) => current ?? null);
    } finally {
      setLoading(false);
    }
  }, []);

  const signOut = useCallback(async () => {
    await fetch("/api/auth/signout", { method: "POST" });
    await refresh();
  }, [refresh]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem("bg_plugins");
      if (raw) setPlugins({ ...DEFAULT_PLUGINS, ...(JSON.parse(raw) as Partial<PluginState>) });
    } catch {
      return;
    }
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 4200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const notify = useCallback((message: string) => setToast(message), []);

  const togglePlugin = useCallback((id: PluginId) => {
    setPlugins((current) => {
      const next = { ...current, [id]: !current[id] };
      try {
        window.localStorage.setItem("bg_plugins", JSON.stringify(next));
      } catch {
        return next;
      }
      return next;
    });
  }, []);

  const openAuth = useCallback((mode: AuthMode = "signup") => {
    setAuthMode(mode);
    setCheckoutPlan(null);
    setAuthOpen(true);
  }, []);

  const openAssistant = useCallback((seed = "") => {
    setAssistantSeed(seed);
    setAssistantOpen(true);
  }, []);

  const openCheckout = useCallback((plan: Plan, cycle: BillingCycle = "monthly") => {
    setCheckoutCycle(cycle);
    setCheckoutPlan(plan);
  }, []);

  const planTier = user?.tier ?? "free";
  const value = useMemo<AppContextValue>(
    () => ({
      user,
      credits: user?.credits ?? FREE_CREDITS,
      planTier,
      canEdit: planAllowsEditing(planTier),
      loading,
      refresh,
      signOut,
      openAuth,
      closeAuth: () => setAuthOpen(false),
      authMode,
      authOpen,
      checkoutPlan,
      checkoutCycle,
      openCheckout,
      closeCheckout: () => setCheckoutPlan(null),
      ratingOpen,
      openRating: () => setRatingOpen(true),
      closeRating: () => setRatingOpen(false),
      assistantOpen,
      assistantSeed,
      openAssistant,
      closeAssistant: () => setAssistantOpen(false),
      plugins,
      togglePlugin,
      notify,
      toast,
    }),
    [
      user,
      planTier,
      loading,
      refresh,
      signOut,
      openAuth,
      authMode,
      authOpen,
      checkoutPlan,
      checkoutCycle,
      openCheckout,
      ratingOpen,
      assistantOpen,
      assistantSeed,
      openAssistant,
      plugins,
      togglePlugin,
      notify,
      toast,
    ],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const context = useContext(AppContext);
  if (!context) throw new Error("useApp must be used inside AppProvider");
  return context;
}
