"use client";

import { GhostButton } from "@/components/GhostButton";
import { AnimatePresence, motion } from "framer-motion";
import { Play } from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { cinematicArtUrl } from "@/lib/art";
import { CREDIT_COSTS } from "@/lib/plans";
import { Panel, SectionHeading } from "@/components/landing/shared";

const WORKS = [
  { title: "Cathedral of Ash", prompt: "obsidian cathedral in drifting ash fog, extreme wide dolly", shape: "aspect-[4/5]", badges: ["8K RAW", "60FPS"] },
  { title: "Silver Velocity", prompt: "silver grand tourer on wet asphalt, low tracking shot", shape: "aspect-[16/10]", badges: ["60FPS"] },
  { title: "The Last Reel", prompt: "old cinema projector in a dark room, volumetric haze", shape: "aspect-[1/1]", badges: ["8K RAW"] },
  { title: "Glass Horizon", prompt: "glass tower skyline at blue hour, slow aerial crane", shape: "aspect-[16/9]", badges: ["8K RAW", "60FPS"] },
  { title: "Portrait No. 04", prompt: "monochrome portrait, rim light, subtle camera push", shape: "aspect-[4/5]", badges: ["8K RAW"] },
  { title: "Midnight Orbit", prompt: "astronaut drifting above a black planet, cinematic pan", shape: "aspect-[16/10]", badges: ["60FPS"] },
  { title: "Static Bloom", prompt: "white flowers blooming in reverse, macro cinematography", shape: "aspect-[1/1]", badges: ["8K RAW"] },
  { title: "Concrete Poetry", prompt: "brutalist architecture, fog, slow lateral camera move", shape: "aspect-[16/9]", badges: ["60FPS"] },
  { title: "Velvet Void", prompt: "silk fabric suspended in darkness, slow motion", shape: "aspect-[4/5]", badges: ["8K RAW", "60FPS"] },
  { title: "Signal Lost", prompt: "abandoned broadcast tower in mist, telephoto push", shape: "aspect-[16/10]", badges: ["8K RAW"] },
  { title: "Chrome Reverie", prompt: "chrome sculpture rotating in a black studio, macro", shape: "aspect-[1/1]", badges: ["60FPS"] },
  { title: "After the Rain", prompt: "empty city street after rainfall, reflections, dolly", shape: "aspect-[16/9]", badges: ["8K RAW", "60FPS"] },
];

export function ShowcaseWall() {
  const router = useRouter();
  const [active, setActive] = useState<string | null>(null);
  const works = useMemo(
    () => WORKS.map((work, index) => ({ ...work, src: cinematicArtUrl(work.prompt, 900, index % 3 === 0 ? 1100 : 620, index + 31) })),
    [],
  );

  return (
    <section id="showcase" className="relative border-b border-white/[0.05] py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <SectionHeading
            center={false}
            eyebrow="Live showcase"
            title="Twelve frames. Infinite directions."
            copy="Every render below was directed in BLACK GHOST. Hover to preview, then remix any prompt into your own scene."
          />
          <div className="flex shrink-0 items-center gap-3 rounded-full border border-white/10 bg-white/[0.03] px-4 py-2 text-[11px] uppercase tracking-[0.18em] text-zinc-400">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-white" />
            12 live renders
          </div>
        </div>

        <div className="mt-14 columns-1 gap-5 sm:columns-2 lg:columns-3">
          {works.map((work, index) => (
            <motion.div
              key={work.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.12 }}
              transition={{ duration: 0.65, delay: (index % 3) * 0.08 }}
              className="mb-5 break-inside-avoid"
              onMouseEnter={() => setActive(work.title)}
              onMouseLeave={() => setActive(null)}
              onFocusCapture={() => setActive(work.title)}
              onBlurCapture={() => setActive(null)}
            >
              <Panel className="group relative overflow-hidden p-2 focus-within:border-white/30">
                <div className={`relative overflow-hidden rounded-2xl ${work.shape}`}>
                  <motion.img
                    src={work.src}
                    alt={`${work.title} cinematic render`}
                    animate={{ scale: active === work.title ? 1.08 : 1 }}
                    transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black via-black/10 to-transparent opacity-80" />
                  <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
                    {work.badges.map((badge) => (
                      <span key={badge} className="rounded-full border border-white/25 bg-black/70 px-2 py-1 text-[9px] font-semibold uppercase tracking-[0.18em] text-white backdrop-blur-md">
                        {badge}
                      </span>
                    ))}
                  </div>
                  <AnimatePresence>
                    {active === work.title ? (
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="absolute inset-0 grid place-items-center bg-black/25"
                      >
                        <span className="flex items-center gap-2 rounded-full border border-white/30 bg-black/75 px-4 py-2 text-[10px] uppercase tracking-[0.24em] text-white backdrop-blur-md">
                          <Play className="h-3 w-3 fill-white" strokeWidth={1} /> Preview playing
                        </span>
                      </motion.div>
                    ) : null}
                  </AnimatePresence>
                  <div className="absolute bottom-3 left-4 right-4">
                    <p className="font-display text-lg text-white">{work.title}</p>
                    <p className="mt-1 line-clamp-1 text-[11px] text-zinc-400">{work.prompt}</p>
                  </div>
                </div>
                <div className="flex items-center justify-between gap-3 px-2 pb-1 pt-3">
                  <span className="text-[10px] uppercase tracking-[0.2em] text-zinc-600">
                    {CREDIT_COSTS.video} credits · 16:9
                  </span>
                  <GhostButton
                    size="sm"
                    ariaLabel={`Remix prompt for ${work.title}`}
                    onClick={() => router.push(`/studio?prompt=${encodeURIComponent(work.prompt)}`)}
                  >
                    Remix Prompt
                  </GhostButton>
                </div>
              </Panel>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
