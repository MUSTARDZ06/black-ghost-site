"use client";

import { useApp } from "@/components/AppProvider";
import { GhostButton } from "@/components/GhostButton";
import { motion } from "framer-motion";
import { ArrowUpRight, Mic, MicOff, Sparkles } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useMemo, useState } from "react";
import { cinematicArtUrl } from "@/lib/art";
import { formatNumber } from "@/lib/format";
import { FREE_CREDITS } from "@/lib/plans";
import { sanitizePrompt } from "@/lib/sanitize";
import { useSpeech } from "@/lib/useSpeech";

const QUICK_PROMPTS = [
  "Chrome cathedral in drifting fog, slow dolly",
  "Midnight sports car, wet asphalt, tracking shot",
  "Monochrome orchid bloom, macro lens, 8K RAW",
  "Silhouette crossing a neon-free skyline, 60FPS",
];

const PROOF = [
  "48M+ Active Creators Worldwide",
  "1.4B+ Videos Rendered",
  "99.99% Uptime",
];

const FRAMES = [
  { prompt: "Obsidian cathedral emerging from fog, cinematic dolly", label: "SCENE 01 / 8K RAW", className: "left-[4%] top-[7%] h-[58%] w-[72%]" },
  { prompt: "Luxury coupe on rain-slick asphalt, low tracking shot", label: "SCENE 02 / 60FPS", className: "right-[2%] top-[32%] h-[44%] w-[52%]" },
  { prompt: "Monochrome portrait in volumetric light, slow push in", label: "SCENE 03 / CINEMA", className: "bottom-[3%] left-[0%] h-[34%] w-[46%]" },
];

export function CinematicHero() {
  const router = useRouter();
  const { credits, openAssistant } = useApp();
  const [prompt, setPrompt] = useState("");
  const onTranscript = useCallback((text: string) => setPrompt(text), []);
  const speech = useSpeech(onTranscript);
  const frames = useMemo(
    () => FRAMES.map((frame, index) => ({ ...frame, src: cinematicArtUrl(frame.prompt, 900, 600, index + 11) })),
    [],
  );

  const create = () => {
    const trimmed = sanitizePrompt(prompt.trim());
    const value = trimmed || "A monochrome cinematic scene rendered in BLACK GHOST studio";
    router.push(`/studio?prompt=${encodeURIComponent(value)}`);
  };

  return (
    <section className="relative overflow-hidden border-b border-white/[0.05] pb-24 pt-20 sm:pb-32 sm:pt-28">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_18%_12%,rgba(255,255,255,0.09),transparent_42%),radial-gradient(circle_at_82%_72%,rgba(255,255,255,0.05),transparent_48%)]" />
      <div className="relative mx-auto grid max-w-7xl items-center gap-16 px-5 sm:px-8 lg:grid-cols-[1.02fr_0.98fr]">
        <div>
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.03] px-4 py-1.5">
              <Sparkles className="h-3.5 w-3.5 text-white" strokeWidth={1.5} />
              <span className="text-[10px] uppercase tracking-[0.32em] text-silver">The cinematic intelligence engine</span>
            </div>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 26 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            className="mt-8 font-display text-5xl leading-[1.02] tracking-tight text-white sm:text-6xl lg:text-[5.25rem]"
          >
            Turn Imagination Into Cinema
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.18 }}
            className="mt-7 max-w-xl text-base leading-relaxed text-silver sm:text-lg"
          >
            Direct, render, and refine studio-grade video from a single sentence. BLACK GHOST turns
            thought into motion with uncanny consistency, frame after frame.
          </motion.p>

          <motion.form
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.28 }}
            onSubmit={(event) => {
              event.preventDefault();
              create();
            }}
            className="mt-10 flex flex-col gap-2 rounded-[1.4rem] border border-white/15 bg-black/70 p-2 shadow-glass backdrop-blur-xl sm:flex-row"
          >
            <label htmlFor="hero-prompt" className="sr-only">
              Cinematic prompt
            </label>
            <input
              id="hero-prompt"
              value={prompt}
              onChange={(event) => setPrompt(event.target.value)}
              placeholder="Describe the cinema you want to create..."
              className="ghost-input min-h-12 flex-1 border-0 bg-transparent px-4 py-3 text-sm text-white focus:shadow-none"
            />
            <button
              type="button"
              onClick={speech.toggle}
              disabled={!speech.supported}
              aria-label={speech.listening ? "Stop voice input" : "Start voice input"}
              aria-pressed={speech.listening}
              className={`grid h-12 w-12 shrink-0 place-items-center rounded-xl border text-white transition-all disabled:cursor-not-allowed disabled:opacity-40 ${
                speech.listening ? "border-white/60 bg-white/15 shadow-[0_0_24px_rgba(255,255,255,0.2)]" : "border-white/10 bg-white/[0.03] hover:border-white/35"
              }`}
            >
              {speech.supported ? <Mic className="h-4 w-4" strokeWidth={1.5} /> : <MicOff className="h-4 w-4" strokeWidth={1.5} />}
            </button>
            <GhostButton type="submit" size="md" ariaLabel="Generate cinematic prompt in studio">
              Create <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.5} />
            </GhostButton>
          </motion.form>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="mt-5 flex flex-wrap gap-2"
          >
            {QUICK_PROMPTS.map((quick) => (
              <button
                key={quick}
                type="button"
                onClick={() => setPrompt(quick)}
                className="rounded-full border border-white/[0.09] bg-white/[0.02] px-3 py-1.5 text-[11px] text-zinc-400 transition-colors hover:border-white/30 hover:text-white"
              >
                {quick}
              </button>
            ))}
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.5 }}
            className="mt-10 grid gap-3 border-t border-white/[0.07] pt-8 sm:grid-cols-3"
          >
            {PROOF.map((proof) => (
              <div key={proof} className="flex items-center gap-2.5">
                <span className="h-1 w-1 shrink-0 rounded-full bg-white shadow-[0_0_10px_rgba(255,255,255,0.8)]" />
                <span className="text-[11px] uppercase tracking-[0.16em] text-zinc-400">{proof}</span>
              </div>
            ))}
          </motion.div>

          <div className="mt-7 flex flex-wrap items-center gap-4 text-xs text-zinc-500">
            <span>{formatNumber(credits)} credits ready · {FREE_CREDITS} free on arrival</span>
            <button
              type="button"
              onClick={() => openAssistant("Direct a cinematic scene for me")}
              className="underline decoration-white/25 underline-offset-4 transition-colors hover:text-white"
            >
              Ask the AI Director
            </button>
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.2, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
          className="relative h-[420px] sm:h-[560px]"
        >
          <div className="absolute inset-0 rounded-[3rem] border border-white/[0.07] bg-gradient-to-br from-white/[0.06] to-transparent" />
          {frames.map((frame, index) => (
            <motion.div
              key={frame.label}
              className={`absolute overflow-hidden rounded-2xl border border-white/15 shadow-glass ${frame.className}`}
              animate={{
                scale: [1, 1.08, 1],
                x: ["0%", index % 2 === 0 ? "2.5%" : "-2.5%", "0%"],
              }}
              transition={{ duration: 16 + index * 4, repeat: Infinity, ease: "easeInOut", delay: index * 1.4 }}
            >
              <img src={frame.src} alt={frame.label} className="h-full w-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
              <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-[9px] uppercase tracking-[0.25em] text-zinc-300">
                <span>{frame.label}</span>
                <span className="flex items-center gap-1 text-white">
                  <span className="h-1.5 w-1.5 rounded-full bg-white" /> LIVE
                </span>
              </div>
            </motion.div>
          ))}
          <div className="ghost-float absolute bottom-[14%] right-[2%] rounded-full border border-white/15 bg-black/80 px-5 py-3 text-center backdrop-blur-xl">
            <p className="font-display text-lg text-white">18ms</p>
            <p className="text-[9px] uppercase tracking-[0.2em] text-zinc-500">Edge latency</p>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
