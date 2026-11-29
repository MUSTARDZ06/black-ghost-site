"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useMemo, useState } from "react";
import { cinematicArtUrl } from "@/lib/art";
import { Panel, SectionHeading } from "@/components/landing/shared";

interface FeedEntry {
  id: string;
  title: string;
  prompt: string;
  time: string;
  src: string;
  mode: string;
}

const TEMPLATES = [
  { title: "Chrome Bloom", prompt: "chrome flower unfurling in a black studio", mode: "TEXT-TO-VIDEO" },
  { title: "Obsidian Run", prompt: "runner crossing a rain-soaked rooftop at night", mode: "CAMERA PATH" },
  { title: "Glass Meridian", prompt: "glass skyline reflected in still water", mode: "8K RAW" },
  { title: "Silent Signal", prompt: "antenna array in thick fog, slow push in", mode: "IMAGE-TO-VIDEO" },
  { title: "Velvet Frame", prompt: "velvet curtain moving in a dark theatre", mode: "MOTION BRUSH" },
  { title: "Night Archive", prompt: "archival reels spinning in a vaulted room", mode: "60FPS" },
];

const SEED_ENTRIES = TEMPLATES.slice(0, 4).map((template, index) => ({
  id: `seed-${index}`,
  title: template.title,
  prompt: template.prompt,
  time: `00:1${index}:0${index + 2}`,
  mode: template.mode,
  src: cinematicArtUrl(template.prompt, 240, 150, 90 + index),
}));

export function GenerationFeed() {
  const [entries, setEntries] = useState<FeedEntry[]>(SEED_ENTRIES);
  const seeded = useMemo(() => SEED_ENTRIES, []);

  useEffect(() => {
    let count = 0;
    const timer = window.setInterval(() => {
      count += 1;
      const template = TEMPLATES[count % TEMPLATES.length];
      const entry: FeedEntry = {
        id: `live-${count}-${Date.now()}`,
        title: template.title,
        prompt: template.prompt,
        mode: template.mode,
        time: new Date().toLocaleTimeString("en-US", { hour12: false }),
        src: cinematicArtUrl(template.prompt, 240, 150, 200 + count),
      };
      setEntries((current) => [entry, ...current].slice(0, 5));
    }, 2600);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <section className="border-b border-white/[0.05] py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <SectionHeading
            center={false}
            eyebrow="Real-time generation feed"
            title="The world is rendering. Right now."
            copy="A living ticker of prompts moving through the BLACK GHOST engine across the globe."
          />
          <div className="flex shrink-0 items-center gap-3 rounded-full border border-white/15 bg-white/[0.03] px-4 py-2 text-[10px] uppercase tracking-[0.24em] text-white">
            <motion.span
              animate={{ opacity: [1, 0.25, 1] }}
              transition={{ duration: 1.6, repeat: Infinity }}
              className="h-1.5 w-1.5 rounded-full bg-white shadow-[0_0_10px_rgba(255,255,255,0.8)]"
            />
            Live stream
          </div>
        </div>

        <div className="mt-14 grid gap-5 lg:grid-cols-[1fr_1.25fr]">
          <Panel className="relative overflow-hidden p-7">
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_20%_10%,rgba(255,255,255,0.07),transparent_55%)]" />
            <div className="relative">
              <p className="text-[10px] uppercase tracking-[0.32em] text-zinc-600">Engine pulse</p>
              <p className="mt-5 font-display text-6xl text-white sm:text-7xl">
                {String(entries.length * 137 + seeded.length).padStart(4, "0")}
              </p>
              <p className="mt-3 text-xs text-silver">renders completed in the last 60 seconds</p>
              <div className="mt-10 flex h-16 items-end gap-1.5">
                {Array.from({ length: 24 }, (_, index) => (
                  <motion.span
                    key={index}
                    animate={{ height: [`${20 + (index * 11) % 60}%`, `${35 + (index * 17) % 65}%`, `${20 + (index * 11) % 60}%`] }}
                    transition={{ duration: 2.4 + (index % 5) * 0.4, repeat: Infinity, ease: "easeInOut" }}
                    className="w-full rounded-sm bg-white/15"
                  />
                ))}
              </div>
            </div>
          </Panel>

          <Panel className="ghost-scroll max-h-[420px] overflow-y-auto p-3 sm:p-4">
            <div className="flex items-center justify-between px-3 py-2 text-[10px] uppercase tracking-[0.25em] text-zinc-600">
              <span>Latest renders</span>
              <span>Mode / time</span>
            </div>
            <div className="ghost-divider" />
            <AnimatePresence initial={false}>
              {entries.map((entry) => (
                <motion.div
                  layout
                  key={entry.id}
                  initial={{ opacity: 0, y: -18 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: 24 }}
                  transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                  className="flex items-center gap-4 border-b border-white/[0.06] px-3 py-3 last:border-0"
                >
                  <img src={entry.src} alt="" aria-hidden="true" className="h-12 w-20 shrink-0 rounded-lg border border-white/10 object-cover" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm text-white">{entry.title}</p>
                    <p className="truncate text-[11px] text-zinc-500">{entry.prompt}</p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="text-[9px] uppercase tracking-[0.18em] text-zinc-400">{entry.mode}</p>
                    <p className="mt-1 font-mono text-[10px] text-zinc-600">{entry.time}</p>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </Panel>
        </div>
      </div>
    </section>
  );
}
