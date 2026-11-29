"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  Aperture,
  ArrowRight,
  CircleHelp,
  Download,
  Eraser,
  Image as ImageIcon,
  Loader2,
  LockKeyhole,
  Maximize2,
  Palette,
  Scissors,
  Sparkles,
  WandSparkles,
  type LucideIcon,
} from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { useApp } from "@/components/AppProvider";
import { GhostButton } from "@/components/GhostButton";
import { Navbar } from "@/components/Navbar";
import { Reveal } from "@/components/Reveal";
import { cinematicArtUrl } from "@/lib/art";
import { formatNumber } from "@/lib/format";
import { proxiedMediaUrl } from "@/lib/media";
import {
  CREDIT_COSTS,
  PLANS,
  PLAN_TIERS,
  findPlanByTier,
  planAllowsEditing,
  type PlanTier,
} from "@/lib/plans";
import { enhancePrompt } from "@/lib/prompt";
import {
  ASPECT_RATIOS,
  EDIT_TOOLS,
  type AspectRatio,
  type EditTool,
  type GeneratedMedia,
} from "@/lib/types";

const TOOL_DETAILS: Record<EditTool, { label: string; hint: string; icon: LucideIcon }> = {
  inpaint: { label: "AI Inpainting", hint: "Rebuild any region", icon: WandSparkles },
  "cut-extend": { label: "Cut / Extend", hint: "Shape the timeline", icon: Scissors },
  "object-removal": { label: "Object Removal", hint: "Clean the frame", icon: Eraser },
  "background-replacement": { label: "Background Replacement", hint: "New world, same light", icon: ImageIcon },
  "style-transfer": { label: "Style Transfer", hint: "Apply a film grade", icon: Palette },
  "upscale-4k": { label: "4K Upscaling", hint: "Recover fine detail", icon: Maximize2 },
};

const EDIT_DIRECTIVES: Record<EditTool, string> = {
  inpaint: "seamless generative inpainting with matching perspective",
  "cut-extend": "cinematic cut and natural frame extension",
  "object-removal": "clean object removal with rebuilt background",
  "background-replacement": "replaced cinematic background with matched shadows",
  "style-transfer": "luxury monochrome film style transfer",
  "upscale-4k": "4K upscale with crisp detail recovery",
};

const TIER_LABELS: Record<PlanTier, string> = {
  free: "Free",
  starter: "Starter",
  creator: "Creator",
  pro: "Pro",
  studio: "Studio",
  enterprise: "Enterprise",
};

const PRO_PLAN = PLANS.find((plan) => plan.tier === "pro") ?? PLANS[0];
const PLACEHOLDER_FRAME = cinematicArtUrl("cinematic post production edit suite", 1280, 720, 42);

export function EditWorkspace() {
  const { credits, planTier, openAssistant, openCheckout, notify, refresh } = useApp();
  const [demoTier, setDemoTier] = useState<PlanTier>(planTier);
  const [tool, setTool] = useState<EditTool>("inpaint");
  const [prompt, setPrompt] = useState("");
  const [sourceImage, setSourceImage] = useState("");
  const [aspect, setAspect] = useState<AspectRatio>("16:9");
  const [enhanced, setEnhanced] = useState("");
  const [history, setHistory] = useState<GeneratedMedia[]>([]);
  const [selected, setSelected] = useState<GeneratedMedia | null>(null);
  const [busy, setBusy] = useState(false);
  const [enhancing, setEnhancing] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    setDemoTier(planTier);
  }, [planTier]);

  useEffect(() => {
    let active = true;
    const loadHistory = async () => {
      try {
        const response = await fetch("/api/media/history", { cache: "no-store" });
        const data = (await response.json()) as { media?: GeneratedMedia[] };
        if (!response.ok || !data.media) return;
        const edits = data.media.filter((item) => item.editTool);
        if (!active) return;
        setHistory(edits);
        setSelected(edits[0] ?? null);
      } catch {
        return;
      }
    };
    void loadHistory();
    return () => {
      active = false;
    };
  }, []);

  const effectiveTier = demoTier;
  const editingUnlocked = planAllowsEditing(effectiveTier);
  const demoUnlocked = editingUnlocked && !planAllowsEditing(planTier);
  const realPlanName = findPlanByTier(planTier)?.name ?? "Ghost Free";

  const upgrade = useCallback(() => {
    if (!PRO_PLAN) {
      notify("Ghost Pro is temporarily unavailable.");
      return;
    }
    openCheckout(PRO_PLAN);
  }, [notify, openCheckout]);

  const enhanceEditPrompt = async () => {
    if (!prompt.trim()) {
      setError("Describe the edit before enhancing it.");
      return;
    }
    setEnhancing(true);
    setError("");
    try {
      const response = await fetch("/api/enhance-prompt", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt,
          tool,
          aspect,
          mode: "text-to-image",
          director: "cinematic-4k",
          camera: "static-tripod",
        }),
      });
      const data = (await response.json()) as { enhancedPrompt?: string };
      if (!response.ok || !data.enhancedPrompt) throw new Error("Enhancement unavailable.");
      setEnhanced(data.enhancedPrompt);
    } catch {
      setEnhanced(
        enhancePrompt(`${prompt.trim()}. ${EDIT_DIRECTIVES[tool]}`, {
          director: "cinematic-4k",
          camera: "static-tripod",
          aspect,
          mode: "text-to-image",
        }),
      );
      notify("Preview enhanced locally.");
    } finally {
      setEnhancing(false);
    }
  };

  const applyEdit = async () => {
    if (!prompt.trim()) {
      setError("Describe the edit you want applied.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/ai-edit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt,
          tool,
          aspect,
          sourceImage: sourceImage.trim() || undefined,
        }),
      });
      const data = (await response.json()) as {
        error?: string;
        media?: GeneratedMedia;
        credits?: number;
        enhancedPrompt?: string;
      };
      if (response.status === 403) {
        const message = demoUnlocked
          ? 'Demo access is preview-only. Use "Upgrade to Ghost Pro" for real AI Editing access.'
          : 'Upgrade to Ghost Pro for real AI Editing access.';
        setError(message);
        notify(message);
        return;
      }
      if (response.status === 402) {
        const message = data.error ?? "Not enough credits for an AI edit.";
        setError(message);
        notify(message);
        return;
      }
      if (!response.ok || !data.media) {
        const message = data.error ?? "The AI edit could not be completed.";
        setError(message);
        notify(message);
        return;
      }
      setSelected(data.media);
      setHistory((current) => [data.media as GeneratedMedia, ...current]);
      setEnhanced(data.enhancedPrompt ?? "");
      await refresh();
      notify(`AI edit applied · ${CREDIT_COSTS.edit} credits used.`);
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : "The AI edit could not be completed.";
      setError(message);
      notify(message);
    } finally {
      setBusy(false);
    }
  };

  const downloadEdit = (item: GeneratedMedia) => {
    const source = item.url ?? item.keyframes[0];
    if (!source) {
      notify("This edit has no downloadable image yet.");
      return;
    }
    window.open(proxiedMediaUrl(source, true), "_blank", "noopener,noreferrer");
  };

  const frameSource = selected?.url ? proxiedMediaUrl(selected.url) : PLACEHOLDER_FRAME;
  const frameRatio =
    selected?.width && selected?.height
      ? `${selected.width} / ${selected.height}`
      : aspect.replace(":", " / ");

  return (
    <main className="min-h-screen bg-void">
      <Navbar />
      <div className="mx-auto max-w-7xl px-5 pb-24 pt-12 sm:px-8">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div>
            <p className="text-[11px] uppercase tracking-[0.35em] text-zinc-500">Post-production</p>
            <h1 className="mt-3 font-display text-3xl sm:text-5xl">Refine every frame.</h1>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-silver">
              Inpaint, cut, replace, restyle, and upscale with a precision editing suite built for
              cinematic work.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <div className="glass rounded-2xl px-5 py-4 text-right">
              <p className="text-[10px] uppercase tracking-widest text-zinc-500">Available</p>
              <p className="font-display text-2xl tabular-nums">{formatNumber(credits)}</p>
            </div>
            <GhostButton
              size="sm"
              onClick={() =>
                openAssistant(
                  "Help me use AI Editing to inpaint, cut or extend, remove objects, replace backgrounds, transfer style, and upscale to 4K.",
                )
              }
            >
              <CircleHelp className="h-3.5 w-3.5" /> Need help?
            </GhostButton>
          </div>
        </div>

        <Reveal className="mt-8">
          <div className="glass rounded-2xl p-4 sm:p-5">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <p className="text-[10px] uppercase tracking-[0.3em] text-zinc-500">Demo plan switcher</p>
                <p className="mt-1 text-xs text-zinc-500">
                  Preview any tier · your real plan is {realPlanName}
                </p>
              </div>
              <div className="flex flex-wrap gap-2" role="group" aria-label="Demo plan tier">
                {PLAN_TIERS.map((tier) => {
                  const active = demoTier === tier;
                  return (
                    <button
                      key={tier}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setDemoTier(tier)}
                      className={`rounded-full border px-3.5 py-1.5 text-[11px] transition-colors ${
                        active
                          ? "border-white/40 bg-white/10 text-white"
                          : "border-white/[0.08] text-zinc-500 hover:border-white/25 hover:text-white"
                      }`}
                    >
                      {TIER_LABELS[tier]}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </Reveal>

        <AnimatePresence mode="wait">
          {editingUnlocked ? (
            <motion.div
              key="editing-suite"
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,380px)_minmax(0,1fr)]"
            >
              <div className="glass h-fit rounded-3xl p-5 sm:p-6">
                <fieldset>
                  <legend className="text-[10px] uppercase tracking-[0.3em] text-zinc-500">
                    Editing tool
                  </legend>
                  <div className="mt-3 grid grid-cols-2 gap-2">
                    {EDIT_TOOLS.map((id) => {
                      const detail = TOOL_DETAILS[id];
                      const Icon = detail.icon;
                      const active = tool === id;
                      return (
                        <button
                          key={id}
                          type="button"
                          aria-pressed={active}
                          onClick={() => setTool(id)}
                          className={`flex min-h-[84px] flex-col items-start justify-center gap-1.5 rounded-xl border px-3 py-2.5 text-left transition-colors ${
                            active
                              ? "border-white/40 bg-white/10 text-white"
                              : "border-white/[0.07] bg-white/[0.02] text-zinc-400 hover:border-white/20 hover:text-white"
                          }`}
                        >
                          <Icon className="h-4 w-4" strokeWidth={1.5} />
                          <span className="text-[11px] font-semibold">{detail.label}</span>
                          <span className="text-[9px] text-zinc-600">{detail.hint}</span>
                        </button>
                      );
                    })}
                  </div>
                </fieldset>

                <div className="mt-7">
                  <label htmlFor="edit-prompt" className="text-[10px] uppercase tracking-[0.3em] text-zinc-500">
                    Edit direction
                  </label>
                  <div className="ghost-input mt-3 p-3">
                    <textarea
                      id="edit-prompt"
                      value={prompt}
                      onChange={(event) => setPrompt(event.target.value.slice(0, 2200))}
                      rows={5}
                      placeholder="Remove the reflection in the glass and extend the shot with a slow dolly in..."
                      className="max-h-44 min-h-[7rem] w-full resize-y bg-transparent text-sm leading-relaxed outline-none placeholder:text-zinc-600"
                    />
                  </div>
                </div>

                <div className="mt-5">
                  <label htmlFor="source-image" className="text-[10px] uppercase tracking-[0.3em] text-zinc-500">
                    Source image URL <span className="normal-case tracking-normal text-zinc-600">(optional)</span>
                  </label>
                  <input
                    id="source-image"
                    type="url"
                    value={sourceImage}
                    onChange={(event) => setSourceImage(event.target.value.slice(0, 500))}
                    placeholder="https://... or /api/media/local/..."
                    className="ghost-input mt-3 px-3 py-2.5 text-xs"
                  />
                </div>

                <div className="mt-6">
                  <p className="text-[10px] uppercase tracking-[0.3em] text-zinc-500">Aspect ratio</p>
                  <div className="mt-3 flex gap-2" role="group" aria-label="Aspect ratio">
                    {ASPECT_RATIOS.map((ratio) => {
                      const active = aspect === ratio;
                      return (
                        <button
                          key={ratio}
                          type="button"
                          aria-pressed={active}
                          onClick={() => setAspect(ratio)}
                          className={`flex-1 rounded-lg border px-2 py-2 text-[11px] transition-colors ${
                            active
                              ? "border-white/40 bg-white/10 text-white"
                              : "border-white/[0.07] text-zinc-500 hover:text-white"
                          }`}
                        >
                          {ratio}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="mt-7">
                  <button
                    type="button"
                    onClick={() => void enhanceEditPrompt()}
                    disabled={enhancing}
                    className="inline-flex items-center gap-2 text-[11px] text-zinc-400 transition-colors hover:text-white disabled:opacity-50"
                  >
                    {enhancing ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
                    Enhance edit prompt
                  </button>
                  {enhanced ? (
                    <div className="mt-3 rounded-xl border border-white/[0.08] bg-white/[0.02] p-3 text-[11px] leading-relaxed text-zinc-400">
                      <p className="mb-1 text-[9px] uppercase tracking-widest text-zinc-600">Enhanced preview</p>
                      {enhanced}
                    </div>
                  ) : null}
                </div>

                {error ? (
                  <p role="alert" className="mt-5 rounded-xl border border-white/10 bg-white/[0.03] p-3 text-xs leading-relaxed text-zinc-200">
                    {error}
                  </p>
                ) : null}

                <div className="mt-6">
                  <GhostButton className="w-full" onClick={() => void applyEdit()} disabled={busy}>
                    {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <WandSparkles className="h-4 w-4" />}
                    {busy ? "Applying AI edit..." : "Apply AI Edit"}
                  </GhostButton>
                  <p className="mt-3 text-center text-[10px] uppercase tracking-[0.2em] text-zinc-600">
                    AI Editing · {CREDIT_COSTS.edit} credits per edit
                  </p>
                  {demoUnlocked ? (
                    <p className="mt-2 text-center text-[10px] leading-relaxed text-zinc-500">
                      Demo preview only · use &quot;Upgrade to Ghost Pro&quot; for real access
                    </p>
                  ) : null}
                </div>
              </div>

              <div className="min-w-0 space-y-6">
                <div className="glass rounded-3xl p-5 sm:p-6">
                  <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                    <p className="text-[10px] uppercase tracking-[0.3em] text-zinc-500">Edited frame</p>
                    {selected?.url ? (
                      <button
                        type="button"
                        onClick={() => downloadEdit(selected)}
                        className="inline-flex items-center gap-2 text-[11px] text-zinc-400 transition-colors hover:text-white"
                      >
                        <Download className="h-3.5 w-3.5" /> Download HD
                      </button>
                    ) : null}
                  </div>
                  <div className="relative overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0A0A0A]">
                    <img
                      src={frameSource}
                      alt={selected?.prompt ?? "Cinematic edit preview"}
                      className="w-full object-cover grayscale contrast-[1.08]"
                      style={{ aspectRatio: frameRatio }}
                    />
                    <div className="absolute left-3 top-3 rounded-full border border-white/15 bg-black/70 px-2.5 py-1 text-[9px] uppercase tracking-widest text-zinc-300 backdrop-blur-xl">
                      {selected ? TOOL_DETAILS[(selected.editTool ?? tool) as EditTool].label : TOOL_DETAILS[tool].label}
                    </div>
                    {busy ? (
                      <div className="absolute inset-0 grid place-items-center bg-black/70 backdrop-blur-sm">
                        <div className="flex items-center gap-2 text-xs uppercase tracking-widest text-zinc-300">
                          <Loader2 className="h-4 w-4 animate-spin" /> Rendering edit
                        </div>
                      </div>
                    ) : null}
                  </div>
                  {sourceImage.trim() ? (
                    <p className="mt-3 truncate text-[10px] text-zinc-600">Source · {sourceImage.trim()}</p>
                  ) : null}
                  {selected ? (
                    <div className="mt-5 rounded-2xl border border-white/[0.06] bg-white/[0.02] p-4">
                      <p className="text-sm leading-relaxed text-zinc-300">{selected.prompt}</p>
                      <div className="mt-3 flex flex-wrap gap-2 text-[10px] uppercase tracking-widest text-zinc-600">
                        <span>{selected.aspect}</span>
                        <span>·</span>
                        <span>{formatNumber(selected.creditsCost)} credits</span>
                        <span>·</span>
                        <span>{selected.provider}</span>
                      </div>
                    </div>
                  ) : (
                    <p className="mt-5 text-xs leading-relaxed text-zinc-600">
                      Choose a tool, describe the change, and your edited frame will appear here.
                    </p>
                  )}
                </div>

                <div className="glass rounded-3xl p-5 sm:p-6">
                  <div className="mb-5 flex items-center justify-between gap-3">
                    <p className="text-[10px] uppercase tracking-[0.3em] text-zinc-500">Edit history</p>
                    <span className="text-[10px] text-zinc-600">{history.length} saved edits</span>
                  </div>
                  {history.length === 0 ? (
                    <p className="text-sm text-zinc-600">Applied edits will collect here automatically.</p>
                  ) : (
                    <div className="ghost-scroll grid max-h-[360px] grid-cols-2 gap-3 overflow-y-auto pr-1 sm:grid-cols-3">
                      {history.map((item) => {
                        const thumb = item.url ?? cinematicArtUrl(item.prompt, 240, 135, item.id.length);
                        const active = selected?.id === item.id;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => setSelected(item)}
                            aria-pressed={active}
                            className={`group overflow-hidden rounded-xl border text-left transition-colors ${
                              active ? "border-white" : "border-white/[0.07] hover:border-white/25"
                            }`}
                          >
                            <div className="relative aspect-video bg-[#0A0A0A]">
                              <img
                                src={proxiedMediaUrl(thumb)}
                                alt=""
                                loading="lazy"
                                className="h-full w-full object-cover grayscale"
                              />
                              <span className="absolute bottom-2 left-2 rounded-full bg-black/70 px-2 py-0.5 text-[9px] uppercase tracking-widest text-zinc-300">
                                {item.editTool ? TOOL_DETAILS[item.editTool as EditTool].label : "Edit"}
                              </span>
                            </div>
                            <p className="line-clamp-2 p-2.5 text-[10px] leading-relaxed text-zinc-500 group-hover:text-zinc-300">
                              {item.prompt}
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="editing-locked"
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,360px)]"
            >
              <div className="glass relative overflow-hidden rounded-[1.75rem] p-8 shadow-glass sm:p-12">
                <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_18%_12%,rgba(255,255,255,0.07),transparent_58%)]" />
                <div className="relative">
                  <div className="grid h-14 w-14 place-items-center rounded-2xl border border-white/15 bg-white/[0.04]">
                    <LockKeyhole className="h-6 w-6 text-white" strokeWidth={1.5} />
                  </div>
                  <p className="mt-8 text-[10px] uppercase tracking-[0.3em] text-zinc-500">
                    Post-production access
                  </p>
                  <h2 className="mt-3 max-w-xl font-display text-3xl leading-tight sm:text-4xl">
                    AI Editing lives behind the veil.
                  </h2>
                  <p className="mt-4 max-w-xl text-sm leading-relaxed text-silver">
                    AI Editing unlocks at Ghost Pro ($99), Ghost Studio ($149), Ghost Enterprise
                    ($399). Preview any tier above, then upgrade for real access.
                  </p>
                  <div className="mt-8 flex flex-wrap gap-3">
                    <GhostButton onClick={upgrade}>
                      <ArrowRight className="h-4 w-4" /> Upgrade to Ghost Pro
                    </GhostButton>
                    <GhostButton
                      onClick={() => {
                        setDemoTier("pro");
                        notify("Demo access unlocked · real edits still require Ghost Pro.");
                      }}
                    >
                      Unlock Demo Access
                    </GhostButton>
                  </div>
                </div>
              </div>
              <div className="glass rounded-[1.75rem] p-8">
                <p className="text-[10px] uppercase tracking-[0.3em] text-zinc-500">Included with editing</p>
                <div className="ghost-divider my-5" />
                <ul className="space-y-4 text-xs leading-relaxed text-silver">
                  {EDIT_TOOLS.map((id) => (
                    <li key={id} className="flex items-start gap-3">
                      <Aperture className="mt-0.5 h-3.5 w-3.5 shrink-0 text-zinc-500" strokeWidth={1.5} />
                      <span>{TOOL_DETAILS[id].label}</span>
                    </li>
                  ))}
                </ul>
                <p className="mt-8 text-[10px] uppercase tracking-[0.2em] text-zinc-600">
                  AI Editing · {CREDIT_COSTS.edit} credits per edit
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </main>
  );
}
