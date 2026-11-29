"use client";

import { motion } from "framer-motion";
import { useMemo, useState, type ReactNode } from "react";
import { cinematicArtUrl } from "@/lib/art";
import { Panel, SectionHeading } from "@/components/landing/shared";

export function CompareSlider() {
  const [value, setValue] = useState(52);
  const images = useMemo(
    () => ({
      before: cinematicArtUrl("raw handheld footage of a dark city street", 1200, 700, 71),
      after: cinematicArtUrl("final grade black city street, stabilized, 8K RAW finish", 1200, 700, 72),
    }),
    [],
  );

  return (
    <section className="border-b border-white/[0.05] py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHeading
          eyebrow="The difference"
          title="Drag the line between raw and rendered."
          copy="One pass through BLACK GHOST turns unstable source footage into a directed, finished frame."
        />
        <RevealCompare>
          <Panel className="mt-14 overflow-hidden p-3 sm:p-5">
            <div className="relative aspect-[16/9] overflow-hidden rounded-2xl border border-white/10 sm:aspect-[2/1]">
              <img src={images.before} alt="Raw unrendered footage" className="absolute inset-0 h-full w-full object-cover" />
              <motion.div
                className="absolute inset-0 overflow-hidden"
                animate={{ clipPath: `inset(0 ${100 - value}% 0 0)` }}
                transition={{ type: "spring", stiffness: 240, damping: 30 }}
              >
                <img src={images.after} alt="Finished cinematic render" className="h-full w-full object-cover" />
              </motion.div>
              <div className="pointer-events-none absolute inset-y-0 w-px bg-white shadow-[0_0_18px_rgba(255,255,255,0.9)]" style={{ left: `${value}%` }}>
                <div className="absolute left-1/2 top-1/2 grid h-11 w-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-white/70 bg-black/80 text-[10px] font-semibold text-white backdrop-blur-md">
                  ↔
                </div>
              </div>
              <span className="pointer-events-none absolute left-5 top-5 rounded-full border border-white/20 bg-black/70 px-3 py-1.5 text-[10px] uppercase tracking-[0.24em] text-white backdrop-blur-md">
                Before
              </span>
              <span className="pointer-events-none absolute right-5 top-5 rounded-full border border-white/20 bg-black/70 px-3 py-1.5 text-[10px] uppercase tracking-[0.24em] text-white backdrop-blur-md">
                After
              </span>
              <label htmlFor="compare-range" className="sr-only">
                Compare raw footage with finished render
              </label>
              <input
                id="compare-range"
                type="range"
                min={0}
                max={100}
                value={value}
                onChange={(event) => setValue(Number(event.target.value))}
                aria-valuetext={`${value}% of the finished render visible`}
                className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0"
              />
            </div>
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 px-1 text-xs text-zinc-500">
              <span>Frame 001 · underexposed source</span>
              <span className="font-mono tabular-nums text-white">{value}% / 100%</span>
              <span>Frame 001 · final cinema grade</span>
            </div>
          </Panel>
        </RevealCompare>
      </div>
    </section>
  );
}

function RevealCompare({ children }: { children: ReactNode }) {
  return (
    <motion.div initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.8 }}>
      {children}
    </motion.div>
  );
}
