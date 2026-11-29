"use client";

import { useApp } from "@/components/AppProvider";
import { GhostButton } from "@/components/GhostButton";
import { motion } from "framer-motion";
import {
  AudioLines,
  Brush,
  Camera,
  Fingerprint,
  Image as ImageIcon,
  ScanLine,
  Type,
  WandSparkles,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo } from "react";
import { cinematicArtUrl } from "@/lib/art";
import { Panel, SectionHeading } from "@/components/landing/shared";

const FEATURES = [
  {
    title: "Text-to-Video",
    copy: "Write a sentence. Watch a directed sequence unfold in cinematic motion.",
    icon: Type,
    action: "assistant" as const,
    seed: "Direct a text-to-video scene with a slow dolly and monochrome lighting",
    span: "lg:col-span-2 lg:row-span-2",
  },
  {
    title: "Image-to-Video",
    copy: "Bring any still into motion with believable depth and camera logic.",
    icon: ImageIcon,
    action: "studio" as const,
    seed: "a still photograph coming alive with a cinematic camera move",
    span: "lg:col-span-2",
  },
  {
    title: "AI Video & Image Editing",
    copy: "Replace, extend, and refine any frame without leaving the timeline.",
    icon: WandSparkles,
    action: "edit" as const,
    seed: "",
    span: "lg:col-span-2",
  },
  {
    title: "Motion Brush",
    copy: "Paint movement into a single object while the rest of the frame holds.",
    icon: Brush,
    action: "studio" as const,
    seed: "paint motion into one object in a cinematic frame",
    span: "lg:col-span-1",
  },
  {
    title: "Camera Path Control",
    copy: "Set dolly, orbit, crane, or handheld paths with director-level precision.",
    icon: Camera,
    action: "assistant" as const,
    seed: "Design a camera path for a cinematic reveal",
    span: "lg:col-span-1",
  },
  {
    title: "AI Voice & Foley Sound",
    copy: "Score the scene with spatially matched voices, ambience, and impact.",
    icon: AudioLines,
    action: "studio" as const,
    seed: "add voice and foley to a cinematic scene",
    span: "lg:col-span-2",
  },
  {
    title: "Character Consistency Lock",
    copy: "Keep faces, wardrobes, and identities stable across every shot.",
    icon: Fingerprint,
    action: "assistant" as const,
    seed: "Maintain character consistency across a multi-shot sequence",
    span: "lg:col-span-2",
  },
  {
    title: "8K Upscaling",
    copy: "Recover detail and finish frames at RAW resolution for the big screen.",
    icon: ScanLine,
    action: "studio" as const,
    seed: "upscale a cinematic frame to 8K RAW detail",
    span: "lg:col-span-2",
  },
];

export function DirectorSuite() {
  const router = useRouter();
  const { openAssistant, canEdit } = useApp();
  const art = useMemo(
    () => FEATURES.map((feature) => cinematicArtUrl(feature.title, 700, 480, feature.title.length)),
    [],
  );

  const activate = (index: number) => {
    const feature = FEATURES[index];
    if (feature.action === "assistant") {
      openAssistant(feature.seed);
      return;
    }
    router.push(`/studio?prompt=${encodeURIComponent(feature.seed)}`);
  };

  return (
    <section id="director-suite" className="border-b border-white/[0.05] py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHeading
          eyebrow="AI Director Suite"
          title="Every tool a director needs. None of the crew."
          copy="Eight connected instruments, one cinematic intent. Choose a tool and keep directing."
        />
        <div className="mt-14 grid auto-rows-[minmax(210px,auto)] grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.12 }}
                transition={{ duration: 0.6, delay: (index % 4) * 0.06 }}
                whileHover={{ y: -5 }}
                className={feature.span}
              >
                <Panel className="relative flex h-full flex-col overflow-hidden p-6 transition-colors duration-300 hover:border-white/30">
                  <img
                    src={art[index]}
                    alt=""
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-30"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-black/30 via-black/80 to-black" />
                  <div className="relative flex h-full flex-col">
                    <div className="flex items-start justify-between gap-3">
                      <span className="grid h-10 w-10 place-items-center rounded-full border border-white/20 bg-black/60 text-white backdrop-blur-md">
                        <Icon className="h-4 w-4" strokeWidth={1.4} />
                      </span>
                      <span className="text-[9px] uppercase tracking-[0.24em] text-zinc-500">
                        {String(index + 1).padStart(2, "0")} / 08
                      </span>
                    </div>
                    <h3 className="mt-auto pt-8 font-display text-lg text-white sm:text-xl">{feature.title}</h3>
                    <p className="mt-2 text-xs leading-relaxed text-silver">{feature.copy}</p>
                    <div className="mt-5 flex items-center justify-between gap-2">
                      {feature.action === "edit" ? (
                        <GhostButton size="sm" href="/studio/edit" ariaLabel={`Open ${feature.title}`}>
                          Open Studio
                        </GhostButton>
                      ) : (
                        <GhostButton size="sm" onClick={() => activate(index)} ariaLabel={`Launch ${feature.title}`}>
                          Launch tool
                        </GhostButton>
                      )}
                      {feature.action === "edit" ? (
                        <span className="text-[9px] uppercase tracking-[0.2em] text-zinc-500">
                          {canEdit ? "Unlocked" : "Upgrade to unlock"}
                        </span>
                      ) : null}
                    </div>
                  </div>
                </Panel>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
