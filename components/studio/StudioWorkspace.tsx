"use client";

import {
  Aperture,
  Clapperboard,
  Download,
  Film,
  Image as ImageIcon,
  Loader2,
  Mic,
  Sparkles,
  WandSparkles,
} from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { useApp } from "@/components/AppProvider";
import { GhostButton } from "@/components/GhostButton";
import { Navbar } from "@/components/Navbar";
import { CinematicVideoCanvas } from "@/components/studio/CinematicVideoCanvas";
import { formatNumber } from "@/lib/format";
import { proxiedMediaUrl } from "@/lib/media";
import { CREDIT_COSTS } from "@/lib/plans";
import { useSpeech } from "@/lib/useSpeech";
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
import { CAMERA_DETAILS, DIRECTOR_DETAILS } from "@/lib/prompt";

const MODES: { id: GenerationMode; label: string; icon: typeof Film }[] = [
  { id: "text-to-video", label: "Text-to-Video", icon: Film },
  { id: "image-to-video", label: "Image-to-Video", icon: Clapperboard },
  { id: "text-to-image", label: "Text-to-Image", icon: ImageIcon },
];

export function StudioWorkspace() {
  const { credits, refresh, notify, openAuth, user } = useApp();
  const [mode, setMode] = useState<GenerationMode>("text-to-video");
  const [director, setDirector] = useState<DirectorPreset>("cinematic-4k");
  const [aspect, setAspect] = useState<AspectRatio>("16:9");
  const [camera, setCamera] = useState<CameraMovement>("slow-dolly-in");
  const [prompt, setPrompt] = useState("");
  const [sourceImage, setSourceImage] = useState("");
  const [history, setHistory] = useState<GeneratedMedia[]>([]);
  const [selected, setSelected] = useState<GeneratedMedia | null>(null);
  const [enhanced, setEnhanced] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const { listening, supported, toggle } = useSpeech((text) =>
    setPrompt((current) => (current ? `${current} ${text}` : text)),
  );

  const cost = mode === "text-to-image" ? CREDIT_COSTS.image : CREDIT_COSTS.video;

  const loadHistory = useCallback(async () => {
    try {
      const response = await fetch("/api/media/history", { cache: "no-store" });
      const data = (await response.json()) as { media?: GeneratedMedia[] };
      if (data.media) {
        setHistory(data.media);
        setSelected((current) => current ?? data.media?.[0] ?? null);
      }
    } catch {
      return;
    }
  }, []);

  useEffect(() => {
    void loadHistory();
    const value = new URLSearchParams(window.location.search).get("prompt");
    if (value) setPrompt(value.slice(0, 2200));
  }, [loadHistory]);

  const previewEnhancement = async () => {
    try {
      const response = await fetch("/api/enhance-prompt", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt, director, camera, aspect, mode }),
      });
      const data = (await response.json()) as { enhancedPrompt?: string };
      setEnhanced(data.enhancedPrompt ?? "");
    } catch {
      setError("Could not preview the enhanced prompt.");
    }
  };

  const generate = async () => {
    if (!prompt.trim()) {
      setError("Write a prompt or use the microphone to describe your scene.");
      return;
    }
    if (credits < cost) {
      openAuth("signup");
      notify("Add credits to keep creating.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const endpoint = mode === "text-to-image" ? "/api/generate-image" : "/api/generate-video";
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt,
          director,
          aspect,
          camera,
          mode,
          sourceImage: mode === "image-to-video" ? sourceImage : undefined,
        }),
      });
      const data = (await response.json()) as {
        error?: string;
        media?: GeneratedMedia;
        enhancedPrompt?: string;
      };
      if (!response.ok || !data.media) throw new Error(data.error ?? "Generation failed.");
      setSelected(data.media);
      setHistory((current) => [data.media as GeneratedMedia, ...current]);
      setEnhanced(data.enhancedPrompt ?? "");
      await refresh();
      notify(
        data.media.kind === "image"
          ? `Image generated in ${CREDIT_COSTS.image} credits.`
          : `Video sequence generated in ${CREDIT_COSTS.video} credits.`,
      );
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Generation failed.");
    } finally {
      setBusy(false);
    }
  };

  const downloadMedia = (item: GeneratedMedia) => {
    const source = item.url ?? item.keyframes[0];
    if (!source) return;
    window.open(proxiedMediaUrl(source, true), "_blank", "noopener,noreferrer");
  };

  return (
    <main className="min-h-screen bg-void">
      <Navbar />
      <div className="mx-auto max-w-7xl px-5 pb-24 pt-12 sm:px-8">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p className="text-[11px] uppercase tracking-[0.35em] text-zinc-500">The studio</p>
            <h1 className="mt-3 font-display text-3xl sm:text-5xl">Direct the impossible.</h1>
            <p className="mt-3 max-w-lg text-sm leading-relaxed text-silver">
              Every generation is enhanced, directed, and saved to your private gallery.
            </p>
          </div>
          <div className="glass flex items-center gap-4 rounded-2xl px-5 py-4">
            <div>
              <p className="text-[10px] uppercase tracking-widest text-zinc-500">Available</p>
              <p className="font-display text-2xl tabular-nums">{formatNumber(credits)}</p>
            </div>
            <div className="h-9 w-px bg-white/10" />
            <div>
              <p className="text-[10px] uppercase tracking-widest text-zinc-500">This render</p>
              <p className="text-sm font-semibold text-zinc-300">{cost} credits</p>
            </div>
          </div>
        </div>

        <div className="mt-10 grid gap-6 lg:grid-cols-[minmax(0,380px)_minmax(0,1fr)]">
          <div className="glass h-fit rounded-3xl p-5 sm:p-6">
            <div>
              <p className="text-[10px] uppercase tracking-[0.3em] text-zinc-500">Generation mode</p>
              <div className="mt-3 grid grid-cols-3 gap-2">
                {MODES.map((item) => {
                  const Icon = item.icon;
                  const active = mode === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setMode(item.id);
                        setSelected(null);
                      }}
                      className={`flex min-h-[72px] flex-col items-center justify-center gap-2 rounded-xl border px-1 text-center text-[10px] transition-colors ${
                        active
                          ? "border-white bg-white/10 text-white"
                          : "border-white/[0.07] bg-white/[0.02] text-zinc-500 hover:text-white"
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-7">
              <p className="text-[10px] uppercase tracking-[0.3em] text-zinc-500">Director preset</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {DIRECTOR_PRESETS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setDirector(preset)}
                    title={DIRECTOR_DETAILS[preset].description}
                    className={`rounded-full border px-3 py-1.5 text-[11px] transition-colors ${
                      director === preset
                        ? "border-white/30 bg-white/10 text-white"
                        : "border-white/[0.07] text-zinc-500 hover:text-white"
                    }`}
                  >
                    {DIRECTOR_DETAILS[preset].label}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-7 grid grid-cols-2 gap-5">
              <div>
                <p className="text-[10px] uppercase tracking-[0.3em] text-zinc-500">Aspect</p>
                <div className="mt-3 flex gap-1.5">
                  {ASPECT_RATIOS.map((ratio) => (
                    <button
                      key={ratio}
                      type="button"
                      onClick={() => setAspect(ratio)}
                      className={`flex-1 rounded-lg border px-2 py-2 text-[11px] ${
                        aspect === ratio
                          ? "border-white/30 bg-white/10 text-white"
                          : "border-white/[0.07] text-zinc-500 hover:text-white"
                      }`}
                    >
                      {ratio}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-[0.3em] text-zinc-500">Camera</p>
                <select
                  className="ghost-input mt-3 px-3 py-2 text-xs"
                  value={camera}
                  onChange={(event) => setCamera(event.target.value as CameraMovement)}
                >
                  {CAMERA_MOVEMENTS.map((movement) => (
                    <option key={movement} value={movement} className="bg-[#0A0A0A]">
                      {CAMERA_DETAILS[movement].label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="mt-7">
              <div className="flex items-center justify-between">
                <p className="text-[10px] uppercase tracking-[0.3em] text-zinc-500">Your direction</p>
                <span className="text-[10px] text-zinc-600">auto-enhanced</span>
              </div>
              <div className="ghost-input mt-3 flex items-start gap-2 p-3">
                <textarea
                  value={prompt}
                  onChange={(event) => setPrompt(event.target.value.slice(0, 2200))}
                  rows={5}
                  placeholder="A ghost drifting through a rain-soaked neon alley, slow dolly in..."
                  className="max-h-44 min-h-[7rem] w-full resize-y bg-transparent text-sm leading-relaxed outline-none placeholder:text-zinc-600"
                />
                <button
                  type="button"
                  onClick={toggle}
                  disabled={!supported}
                  className={`grid h-8 w-8 shrink-0 place-items-center rounded-full border ${
                    listening ? "border-white bg-white/10 text-white" : "border-white/10 text-zinc-500"
                  } disabled:opacity-40`}
                  aria-label="Voice input"
                >
                  <Mic className="h-3.5 w-3.5" />
                </button>
              </div>
              {mode === "image-to-video" ? (
                <div className="mt-3">
                  <input
                    className="ghost-input px-3 py-2.5 text-xs"
                    value={sourceImage}
                    onChange={(event) => setSourceImage(event.target.value)}
                    placeholder="Source image URL (optional)"
                  />
                  <button
                    type="button"
                    className="mt-2 text-[11px] text-zinc-500 underline underline-offset-4 hover:text-white"
                    onClick={() => {
                      const latest = history.find((item) => item.kind === "image" && item.url);
                      if (latest?.url) setSourceImage(latest.url);
                      else notify("Generate an image first, then reuse it here.");
                    }}
                  >
                    Use my latest generated image
                  </button>
                </div>
              ) : null}
              <button
                type="button"
                onClick={previewEnhancement}
                className="mt-3 inline-flex items-center gap-2 text-[11px] text-zinc-500 hover:text-white"
              >
                <Sparkles className="h-3.5 w-3.5" /> Preview cinematic enhancement
              </button>
              {enhanced ? (
                <p className="mt-3 rounded-xl border border-white/[0.06] bg-white/[0.02] p-3 text-[11px] leading-relaxed text-zinc-500">
                  {enhanced}
                </p>
              ) : null}
            </div>

            {error ? <p className="mt-5 text-xs text-zinc-300">{error}</p> : null}

            <div className="mt-6">
              <GhostButton className="w-full" onClick={generate} disabled={busy}>
                {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <WandSparkles className="h-4 w-4" />}
                {busy ? "Directing your scene..." : `Generate ${mode === "text-to-image" ? "Image" : "Video"}`}
              </GhostButton>
              {!user ? (
                <p className="mt-3 text-center text-[10px] text-zinc-600">
                  Guest studio · sign in to keep your work across devices
                </p>
              ) : null}
            </div>
          </div>

          <div className="min-w-0 space-y-6">
            <div className="glass rounded-3xl p-5 sm:p-6">
              <div className="mb-5 flex items-center justify-between gap-3">
                <p className="text-[10px] uppercase tracking-[0.3em] text-zinc-500">Rendered output</p>
                {selected ? (
                  <button
                    type="button"
                    onClick={() => downloadMedia(selected)}
                    className="inline-flex items-center gap-2 text-[11px] text-zinc-400 hover:text-white"
                  >
                    <Download className="h-3.5 w-3.5" /> Download HD
                  </button>
                ) : null}
              </div>

              {selected ? (
                <div className="space-y-5">
                  {selected.kind === "image" && selected.url ? (
                    <img
                      src={proxiedMediaUrl(selected.url)}
                      alt={selected.prompt}
                      className="w-full rounded-2xl border border-white/[0.08] object-cover grayscale contrast-[1.08]"
                      style={{ aspectRatio: `${selected.width ?? 16} / ${selected.height ?? 9}` }}
                    />
                  ) : null}
                  {selected.kind === "video" && selected.renderMode === "canvas" ? (
                    <CinematicVideoCanvas media={selected} />
                  ) : null}
                  {selected.kind === "video" && selected.renderMode === "file" && selected.url ? (
                    <video
                      src={proxiedMediaUrl(selected.url)}
                      controls
                      playsInline
                      className="w-full rounded-2xl border border-white/[0.08] bg-black grayscale contrast-[1.08]"
                    />
                  ) : null}
                  {selected.kind === "video" && selected.renderMode === "file" && !selected.url ? (
                    <div className="grid min-h-[320px] place-items-center rounded-2xl border border-white/[0.08] bg-black text-sm text-zinc-500">
                      Video preview unavailable — download the rendered file instead.
                    </div>
                  ) : null}
                  <div className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-4">
                    <p className="text-sm leading-relaxed text-zinc-300">{selected.prompt}</p>
                    <div className="mt-3 flex flex-wrap gap-2 text-[10px] uppercase tracking-widest text-zinc-600">
                      <span>{DIRECTOR_DETAILS[selected.director].label}</span>
                      <span>·</span>
                      <span>{CAMERA_DETAILS[selected.camera].label}</span>
                      <span>·</span>
                      <span>{selected.aspect}</span>
                      <span>·</span>
                      <span>{selected.provider}</span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="grid min-h-[420px] place-items-center rounded-2xl border border-dashed border-white/10 bg-[radial-gradient(circle_at_50%_35%,rgba(255,255,255,0.04),transparent_60%)]">
                  <div className="max-w-sm text-center">
                    <div className="ghost-float mx-auto grid h-16 w-16 place-items-center rounded-full border border-white/10 bg-white/[0.03]">
                      <Aperture className="h-6 w-6 text-zinc-400" strokeWidth={1.25} />
                    </div>
                    <h2 className="mt-6 font-display text-xl">Your frame awaits.</h2>
                    <p className="mt-2 text-sm leading-relaxed text-zinc-500">
                      Write a direction on the left, choose a director preset, and let BLACK GHOST
                      compose the scene.
                    </p>
                  </div>
                </div>
              )}
            </div>

            <div className="glass rounded-3xl p-5 sm:p-6">
              <div className="mb-5 flex items-center justify-between">
                <p className="text-[10px] uppercase tracking-[0.3em] text-zinc-500">Your gallery</p>
                <span className="text-[10px] text-zinc-600">{history.length} saved frames</span>
              </div>
              {history.length === 0 ? (
                <p className="text-sm text-zinc-600">Generated media will appear here automatically.</p>
              ) : (
                <div className="ghost-scroll grid max-h-[420px] grid-cols-2 gap-3 overflow-y-auto pr-1 sm:grid-cols-3 lg:grid-cols-4">
                  {history.map((item) => {
                    const thumb = item.url ?? item.keyframes[0];
                    const active = selected?.id === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setSelected(item)}
                        className={`group overflow-hidden rounded-xl border text-left transition-colors ${
                          active ? "border-white" : "border-white/[0.07] hover:border-white/25"
                        }`}
                      >
                        <div className="relative aspect-video bg-[#0A0A0A]">
                          {thumb && item.kind === "image" ? (
                            <img src={proxiedMediaUrl(thumb)} alt="" className="h-full w-full object-cover grayscale" loading="lazy" />
                          ) : item.keyframes[0] ? (
                            <img src={proxiedMediaUrl(item.keyframes[0])} alt="" className="h-full w-full object-cover grayscale" loading="lazy" />
                          ) : (
                            <div className="grid h-full place-items-center text-zinc-700">
                              <Film className="h-5 w-5" />
                            </div>
                          )}
                          <span className="absolute bottom-2 left-2 rounded-full bg-black/70 px-2 py-0.5 text-[9px] uppercase tracking-widest text-zinc-300">
                            {item.kind}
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
        </div>
      </div>
    </main>
  );
}
