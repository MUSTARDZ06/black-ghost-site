"use client";

import { Reveal } from "@/components/Reveal";
import type { ReactNode } from "react";

export function SectionHeading({
  eyebrow,
  title,
  copy,
  center = true,
}: {
  eyebrow: string;
  title: string;
  copy?: string;
  center?: boolean;
}) {
  return (
    <Reveal className={center ? "mx-auto max-w-3xl text-center" : "max-w-3xl"}>
      <p className="text-[11px] uppercase tracking-[0.4em] text-zinc-500">{eyebrow}</p>
      <h2 className="mt-5 font-display text-3xl leading-tight text-white sm:text-5xl">{title}</h2>
      {copy ? <p className="mt-5 text-sm leading-relaxed text-silver sm:text-base">{copy}</p> : null}
    </Reveal>
  );
}

export function Panel({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={`glass rounded-[1.75rem] shadow-glass ${className}`.trim()}>{children}</div>
  );
}
