"use client";

import { GhostButton } from "@/components/GhostButton";
import { AnimatePresence, motion } from "framer-motion";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { cinematicArtUrl } from "@/lib/art";
import { Panel, SectionHeading } from "@/components/landing/shared";

const CATEGORIES = ["All", "Sci-Fi", "Luxury Ads", "Anime", "Dark Fantasy", "Architecture"] as const;
type Category = (typeof CATEGORIES)[number];

const PROMPTS = [
  { category: "Sci-Fi", title: "Orbital Silence", prompt: "A lone astronaut drifting past a monolithic station, volumetric starlight, slow dolly, 8K RAW" },
  { category: "Sci-Fi", title: "Signal / 2049", prompt: "A derelict transmitter on a dust planet, sweeping antenna, telephoto push, 60FPS" },
  { category: "Luxury Ads", title: "Midnight Arrival", prompt: "A black couture gown catching rim light in a marble hall, slow tracking shot, luxury film grade" },
  { category: "Luxury Ads", title: "Chrome Heritage", prompt: "A vintage silver coupe gliding through a tunnel of light, low camera glide, premium commercial" },
  { category: "Anime", title: "Ink & Velocity", prompt: "Anime courier racing across rooftops at dawn, ink-line detail, dynamic camera whip" },
  { category: "Anime", title: "Quiet Horizon", prompt: "Anime heroine standing before a monochrome sea, drifting clouds, gentle push in" },
  { category: "Dark Fantasy", title: "The Hollow Crown", prompt: "A shadowed king walking through a ruined cathedral, ash falling, gothic cinematic pan" },
  { category: "Dark Fantasy", title: "Wolves of Fog", prompt: "Silhouetted wolves crossing a mist forest, moon shafts, slow handheld pursuit" },
  { category: "Architecture", title: "Concrete Cathedral", prompt: "Brutalist concrete atrium with a single shaft of light, slow crane descent, 8K RAW" },
  { category: "Architecture", title: "Glass Meridian", prompt: "Mirror-glass tower rising above still water, dawn haze, precise lateral dolly" },
] as const;

export function PromptLibrary() {
  const router = useRouter();
  const [category, setCategory] = useState<Category>("All");
  const visible = useMemo(
    () => (category === "All" ? PROMPTS : PROMPTS.filter((item) => item.category === category)),
    [category],
  );

  return (
    <section id="prompts" className="border-b border-white/[0.05] bg-obsidian py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHeading
          eyebrow="Inspiration deck"
          title="Prompt library. Directed by masters."
          copy="Start from a proven cinematic direction, then make it unmistakably yours."
        />

        <div className="mt-10 flex flex-wrap justify-center gap-2" role="group" aria-label="Filter prompts by category">
          {CATEGORIES.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setCategory(item)}
              aria-pressed={category === item}
              className={`rounded-full border px-4 py-2 text-[11px] uppercase tracking-[0.18em] transition-colors ${
                category === item
                  ? "border-white/60 bg-white text-black"
                  : "border-white/10 bg-white/[0.02] text-zinc-500 hover:border-white/30 hover:text-white"
              }`}
            >
              {item}
            </button>
          ))}
        </div>

        <motion.div layout className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {visible.map((item, index) => (
              <motion.div
                layout
                key={item.title}
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.4, delay: index * 0.03 }}
              >
                <Panel className="group h-full overflow-hidden">
                  <div className="relative aspect-[16/9] overflow-hidden">
                    <img
                      src={cinematicArtUrl(item.prompt, 800, 450, item.title.length + index)}
                      alt={`${item.title} inspiration frame`}
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/90 to-transparent" />
                    <span className="absolute left-4 top-4 rounded-full border border-white/25 bg-black/70 px-3 py-1 text-[9px] uppercase tracking-[0.2em] text-white backdrop-blur-md">
                      {item.category}
                    </span>
                  </div>
                  <div className="flex flex-col p-5">
                    <h3 className="font-display text-lg text-white">{item.title}</h3>
                    <p className="mt-2 flex-1 text-xs leading-relaxed text-silver">{item.prompt}</p>
                    <div className="mt-5">
                      <GhostButton
                        size="sm"
                        ariaLabel={`Use prompt: ${item.title}`}
                        onClick={() => router.push(`/studio?prompt=${encodeURIComponent(item.prompt)}`)}
                      >
                        Use this prompt
                      </GhostButton>
                    </div>
                  </div>
                </Panel>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  );
}
