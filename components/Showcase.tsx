"use client";

import { motion } from "framer-motion";
import { Play } from "lucide-react";
import Link from "next/link";
import { Reveal } from "@/components/Reveal";
import { cinematicArtUrl } from "@/lib/art";

const FRAMES = [
  {
    title: "Midnight Reverie",
    category: "Dark Fantasy",
    prompt: "a ghostly figure in a velvet cloak drifting through a rain soaked gothic cathedral, volumetric fog, 35mm anamorphic lens",
    seed: 103,
    span: "md:col-span-2 md:row-span-2",
  },
  {
    title: "Chrome Bloom",
    category: "Commercial Ad",
    prompt: "luxury chrome perfume bottle on black marble, moody studio lighting, glossy reflections, 8k product photography",
    seed: 207,
    span: "",
  },
  {
    title: "Neon Ghost",
    category: "Cinematic 4K",
    prompt: "silhouette of a woman walking through a rain soaked tokyo alley at midnight, reflections on wet asphalt, high contrast monochrome grade",
    seed: 318,
    span: "",
  },
  {
    title: "Orbital Silence",
    category: "Documentary",
    prompt: "astronaut floating above a barren martian plain at dusk, natural light, documentary realism, subtle film grain",
    seed: 421,
    span: "",
  },
  {
    title: "Porcelain Storm",
    category: "Anime & 3D",
    prompt: "stylized 3d anime portrait of a warrior in porcelain armor, swirling snow, cinematic cel shading, rim light",
    seed: 529,
    span: "",
  },
  {
    title: "The Last Frame",
    category: "Cinematic 4K",
    prompt: "vintage camera on a dark table, a single beam of light, dust particles floating, shallow depth of field, 35mm anamorphic",
    seed: 637,
    span: "md:col-span-2",
  },
];

export function Showcase() {
  return (
    <section id="showcase" className="relative border-t border-white/[0.05] py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <Reveal className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div>
            <p className="text-[11px] uppercase tracking-[0.35em] text-zinc-500">The showcase</p>
            <h2 className="mt-4 max-w-xl font-display text-3xl leading-tight sm:text-5xl">
              Frames that feel
              <span className="text-zinc-600"> impossibly real.</span>
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-silver">
            A curated collection of AI-directed moments. Every frame begins with a sentence and ends
            with a story.
          </p>
        </Reveal>

        <div className="mt-12 grid auto-rows-[190px] grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-4">
          {FRAMES.map((frame, index) => (
            <Reveal key={frame.title} delay={index * 0.06} className={`group relative overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0A0A0A] ${frame.span}`}>
              <motion.img
                src={cinematicArtUrl(frame.prompt, 960, 640, frame.seed)}
                alt={frame.title}
                loading="lazy"
                className="h-full w-full object-cover opacity-75 transition-all duration-700 group-hover:scale-105 group-hover:opacity-95"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/10 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-5">
                <div className="flex items-end justify-between gap-3">
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.25em] text-zinc-400">{frame.category}</p>
                    <h3 className="mt-1 font-display text-lg">{frame.title}</h3>
                  </div>
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-white/20 bg-black/50 opacity-0 transition-opacity group-hover:opacity-100">
                    <Play className="h-3 w-3 fill-white text-white" />
                  </span>
                </div>
              </div>
            </Reveal>
          ))}
        </div>

        <Reveal delay={0.2} className="mt-12 text-center">
          <Link
            href="/studio"
            className="text-sm text-silver underline decoration-white/20 underline-offset-8 transition-colors hover:text-white"
          >
            Direct your own frame in the studio
          </Link>
        </Reveal>
      </div>
    </section>
  );
}
