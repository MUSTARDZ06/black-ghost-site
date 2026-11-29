"use client";

import { motion } from "framer-motion";
import { Check, Minus } from "lucide-react";
import { Panel, SectionHeading } from "@/components/landing/shared";

const ROWS = [
  { feature: "First frame latency", ghost: "<18ms edge", rest: "2–8 seconds" },
  { feature: "8K RAW output", ghost: true, rest: false },
  { feature: "Native 60FPS renders", ghost: true, rest: "Add-on" },
  { feature: "Frame-level AI editing", ghost: true, rest: false },
  { feature: "Character consistency lock", ghost: true, rest: false },
  { feature: "Voice & foley generation", ghost: true, rest: false },
  { feature: "Commercial license", ghost: "Included", rest: "Enterprise only" },
  { feature: "Credit rollover", ghost: true, rest: false },
  { feature: "Developer API access", ghost: "Enterprise", rest: "Waitlist" },
] as const;

function Cell({ value }: { value: boolean | string }) {
  if (value === true) {
    return <Check className="mx-auto h-4 w-4 text-white" strokeWidth={1.6} aria-label="Included" />;
  }
  if (value === false) {
    return <Minus className="mx-auto h-4 w-4 text-zinc-700" strokeWidth={1.6} aria-label="Not included" />;
  }
  return <span className="text-white">{value}</span>;
}

export function ComparisonMatrix() {
  return (
    <section className="border-b border-white/[0.05] py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHeading
          eyebrow="Comparison matrix"
          title="BLACK GHOST vs. The Rest"
          copy="Same brief. Radically different ceiling. Here is what changes when the engine is built for cinema first."
        />
        <Panel className="ghost-scroll mt-14 overflow-x-auto p-0">
          <table className="w-full min-w-[680px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-white/10">
                <th scope="col" className="px-6 py-5 text-[10px] uppercase tracking-[0.28em] text-zinc-600">
                  Capability
                </th>
                <th scope="col" className="px-6 py-5 text-center font-display text-base text-white">
                  BLACK GHOST
                </th>
                <th scope="col" className="px-6 py-5 text-center text-[10px] uppercase tracking-[0.28em] text-zinc-600">
                  The Rest
                </th>
              </tr>
            </thead>
            <tbody>
              {ROWS.map((row, index) => (
                <motion.tr
                  key={row.feature}
                  initial={{ opacity: 0 }}
                  whileInView={{ opacity: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: index * 0.03 }}
                  className="border-b border-white/[0.06] last:border-0"
                >
                  <th scope="row" className="px-6 py-5 font-normal text-silver">
                    {row.feature}
                  </th>
                  <td className="px-6 py-5 text-center">
                    <Cell value={row.ghost} />
                  </td>
                  <td className="px-6 py-5 text-center text-zinc-500">
                    <Cell value={row.rest} />
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </Panel>
      </div>
    </section>
  );
}
