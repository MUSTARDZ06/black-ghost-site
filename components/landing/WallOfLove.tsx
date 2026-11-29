"use client";

import { useApp } from "@/components/AppProvider";
import { GhostButton } from "@/components/GhostButton";
import { motion } from "framer-motion";
import { useMemo } from "react";
import { cinematicArtUrl } from "@/lib/art";
import { Panel, SectionHeading } from "@/components/landing/shared";

const STORIES = [
  {
    quote: "We replaced a six-person edit suite with one prompt bar and shipped the campaign in a day.",
    name: "Mara Voss",
    role: "Creative Director, AURUM FILMS",
    prompt: "luxury campaign film in a marble hall, slow dolly",
  },
  {
    quote: "The consistency lock is the first thing that has ever made an AI sequence feel like a real shoot.",
    name: "Ilias Ren",
    role: "Filmmaker, NOIR HOUSE",
    prompt: "monochrome character walking through fog, tracking shot",
  },
  {
    quote: "Our team renders more variations before lunch than we used to brief in a week.",
    name: "Nia Calder",
    role: "Head of Production, VANTAGE",
    prompt: "glass tower skyline at dawn, crane descent",
  },
  {
    quote: "It feels less like a generator and more like a director who never sleeps.",
    name: "Theo Marchetti",
    role: "Founder, ATELIER 09",
    prompt: "silver coupe in a dark tunnel, low camera glide",
  },
  {
    quote: "The 8K RAW finish survived a theatrical delivery review without a single note.",
    name: "Sora Ellison",
    role: "Post Supervisor, MONOLITH STUDIO",
    prompt: "obsidian cathedral in volumetric light, extreme wide",
  },
  {
    quote: "I wrote the scene, the camera path, and the foley in one sitting. That should not be possible.",
    name: "Adrian Vale",
    role: "Independent Creator",
    prompt: "rain-soaked rooftop chase, handheld camera",
  },
];

export function WallOfLove() {
  const { openRating } = useApp();
  const art = useMemo(() => STORIES.map((story) => cinematicArtUrl(story.prompt, 600, 400, story.name.length)), []);

  return (
    <section className="border-b border-white/[0.05] py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <SectionHeading
            center={false}
            eyebrow="Creator wall of love"
            title="Loved by people who care about the frame."
            copy="Directors, studios, brands, and indie makers keep shipping with BLACK GHOST."
          />
          <GhostButton onClick={openRating} ariaLabel="Open the rating dialog">
            Leave a review
          </GhostButton>
        </div>

        <div className="mt-14 columns-1 gap-5 sm:columns-2 lg:columns-3">
          {STORIES.map((story, index) => (
            <motion.div
              key={story.name}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.6, delay: (index % 3) * 0.07 }}
              className="mb-5 break-inside-avoid"
            >
              <Panel className="relative overflow-hidden p-6">
                <img src={art[index]} alt="" aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-20" />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/50 via-black/85 to-black" />
                <div className="relative">
                  <p className="text-[11px] tracking-[0.3em] text-white" aria-label="Five out of five stars">
                    ★★★★★
                  </p>
                  <blockquote className="mt-5 font-display text-lg leading-snug text-white">“{story.quote}”</blockquote>
                  <div className="ghost-divider my-6" />
                  <div className="flex items-center gap-3">
                    <span className="grid h-9 w-9 place-items-center rounded-full border border-white/20 text-[10px] text-white">
                      {story.name.split(" ").map((part) => part[0]).join("")}
                    </span>
                    <div>
                      <p className="text-xs font-semibold text-white">{story.name}</p>
                      <p className="mt-1 text-[10px] uppercase tracking-[0.16em] text-zinc-500">{story.role}</p>
                    </div>
                  </div>
                </div>
              </Panel>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
