"use client";

import { motion } from "framer-motion";
import { ArrowRight, Clapperboard, Mic, Sparkles, WandSparkles } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { GhostButton } from "@/components/GhostButton";
import { Reveal } from "@/components/Reveal";
import { useSpeech } from "@/lib/useSpeech";

const QUICK_PROMPTS = [
  "a ghost drifting through a rain-soaked neon alley",
  "luxury watch rotating in a volumetric studio beam",
  "drone pan over a frozen gothic cathedral at dawn",
];

export function Hero() {
  const router = useRouter();
  const [prompt, setPrompt] = useState("");
  const { listening, supported, toggle } = useSpeech((text) => setPrompt(text));

  const launch = () => {
    const value = prompt.trim() || QUICK_PROMPTS[0];
    router.push(`/studio?prompt=${encodeURIComponent(value)}`);
  };

  return (
    <section className="relative overflow-hidden">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute left-1/2 top-[-18rem] h-[38rem] w-[38rem] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(255,255,255,0.06),transparent_65%)] blur-3xl" />
        <div className="absolute right-[-12rem] top-40 h-[30rem] w-[30rem] rounded-full bg-[radial-gradient(circle,rgba(255,255,255,0.035),transparent_68%)] blur-3xl" />
      </div>

      <div className="relative mx-auto max-w-7xl px-5 pb-24 pt-24 sm:px-8 sm:pt-32">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto max-w-4xl text-center"
        >
          <div className="mx-auto mb-7 inline-flex items-center gap-2 rounded-full border border-white/[0.08] bg-white/[0.03] px-4 py-2 text-[11px] uppercase tracking-[0.26em] text-zinc-400">
            <Sparkles className="h-3.5 w-3.5 text-white" />
            AI cinema studio · zero setup
          </div>
          <h1 className="font-display text-[2.65rem] leading-[1.08] tracking-tight sm:text-6xl lg:text-[5.2rem]">
            Turn Imagination
            <br />
<span className="text-white">Into Cinema</span>
          </h1>
          <p className="mx-auto mt-7 max-w-2xl text-base leading-relaxed text-silver sm:text-lg">
            Create breathtaking AI video and image sequences in seconds. Direct every frame with
            cinematic presets, camera movements, and instant HD downloads — no GPU, no waitlist.
          </p>
        </motion.div>

        <Reveal delay={0.2} className="mx-auto mt-12 max-w-3xl">
          <div className="glass rounded-[1.5rem] p-2 shadow-glass">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <div className="flex flex-1 items-center gap-3 px-4 py-3">
                <WandSparkles className="h-4 w-4 shrink-0 text-zinc-500" />
                <input
                  className="w-full bg-transparent text-sm text-white outline-none placeholder:text-zinc-600"
                  value={prompt}
                  onChange={(event) => setPrompt(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") launch();
                  }}
                  placeholder="Describe the scene you want to bring to life..."
                  aria-label="Cinematic prompt"
                />
                <button
                  type="button"
                  onClick={toggle}
                  disabled={!supported}
                  className={`grid h-9 w-9 shrink-0 place-items-center rounded-full border transition-colors ${
                    listening
                      ? "border-white bg-white/10 text-white"
                      : "border-white/10 text-zinc-400 hover:border-white/25 hover:text-white"
                  } disabled:opacity-40`}
                  aria-label="Voice to cinema"
                  title={supported ? "Voice to cinema" : "Speech recognition unavailable"}
                >
                  <Mic className="h-4 w-4" />
                </button>
              </div>
              <GhostButton size="md" className="shrink-0" onClick={launch}>
                Create Now <ArrowRight className="h-4 w-4" />
              </GhostButton>
            </div>
          </div>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
            {QUICK_PROMPTS.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setPrompt(item)}
                className="rounded-full border border-white/[0.07] bg-white/[0.02] px-3 py-1.5 text-[11px] text-zinc-500 transition-colors hover:border-white/20 hover:text-white"
              >
                {item.length > 46 ? `${item.slice(0, 46)}...` : item}
              </button>
            ))}
          </div>
        </Reveal>

        <Reveal delay={0.35} className="mt-20">
          <div className="flex items-center justify-center gap-2 text-[11px] uppercase tracking-[0.3em] text-zinc-600">
            <Clapperboard className="h-3.5 w-3.5" />
            Directed by you · rendered by BLACK GHOST
          </div>
        </Reveal>
      </div>
    </section>
  );
}
