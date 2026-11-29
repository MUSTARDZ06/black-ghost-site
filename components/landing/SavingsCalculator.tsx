"use client";

import { useApp } from "@/components/AppProvider";
import { AnimatePresence, motion } from "framer-motion";
import { useMemo, useState } from "react";
import { CREDIT_COSTS, PLANS, planAllowsEditing } from "@/lib/plans";
import { Panel, SectionHeading } from "@/components/landing/shared";

const currency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
const number = new Intl.NumberFormat("en-US");

export function SavingsCalculator() {
  const { planTier } = useApp();
  const [videos, setVideos] = useState(24);
  const stats = useMemo(() => {
    const plan = PLANS.find((item) => item.tier === planTier) ?? PLANS[0];
    const creditsNeeded = videos * CREDIT_COSTS.video;
    const extraCredits = Math.max(0, creditsNeeded - plan.credits);
    const ghostSpend = plan.price + extraCredits * 0.03;
    const studioSpend = videos * 1850;
    const saved = Math.max(0, studioSpend - ghostSpend);
    const percentage = studioSpend > 0 ? Math.round((saved / studioSpend) * 100) : 0;
    const studioHours = videos * 9;
    const ghostHours = (videos * 6 + 20) / 60;
    return {
      plan,
      creditsNeeded,
      extraCredits,
      ghostSpend,
      studioSpend,
      saved,
      percentage,
      hoursSaved: Math.max(0, studioHours - ghostHours),
      canEdit: planAllowsEditing(planTier),
    };
  }, [videos, planTier]);

  const metric = (label: string, value: string, delay: number) => (
    <div className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-5">
      <p className="text-[10px] uppercase tracking-[0.28em] text-zinc-600">{label}</p>
      <AnimatePresence mode="wait">
        <motion.p
          key={value}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.32, delay }}
          className="mt-3 font-display text-2xl text-white sm:text-3xl"
        >
          {value}
        </motion.p>
      </AnimatePresence>
    </div>
  );

  return (
    <section className="border-b border-white/[0.05] bg-obsidian py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHeading
          eyebrow="Economics of imagination"
          title="A studio budget without the studio."
          copy="Move the dial. See what BLACK GHOST saves against a traditional production schedule, using your current plan."
        />
        <Panel className="mt-14 grid gap-10 p-7 sm:p-10 lg:grid-cols-[0.95fr_1.05fr]">
          <div>
            <div className="flex items-end justify-between gap-4">
              <div>
                <label htmlFor="video-volume" className="text-[11px] uppercase tracking-[0.28em] text-zinc-500">
                  Videos per month
                </label>
                <p className="mt-2 font-display text-5xl text-white">{videos}</p>
              </div>
              <span className="rounded-full border border-white/15 px-3 py-1.5 text-[10px] uppercase tracking-[0.2em] text-zinc-400">
                {stats.plan.name}
              </span>
            </div>
            <input
              id="video-volume"
              type="range"
              min={1}
              max={200}
              step={1}
              value={videos}
              onChange={(event) => setVideos(Number(event.target.value))}
              aria-valuetext={`${videos} videos per month`}
              className="mt-8 h-1.5 w-full cursor-pointer appearance-none rounded-full bg-white/15 accent-white"
            />
            <div className="mt-3 flex justify-between text-[10px] uppercase tracking-[0.2em] text-zinc-600">
              <span>1 video</span>
              <span>200 videos</span>
            </div>
            <div className="mt-8 space-y-3 text-xs text-silver">
              <div className="flex justify-between border-b border-white/[0.07] pb-3">
                <span>Credits required</span>
                <span className="tabular-nums text-white">{number.format(stats.creditsNeeded)}</span>
              </div>
              <div className="flex justify-between border-b border-white/[0.07] pb-3">
                <span>Included with {stats.plan.name}</span>
                <span className="tabular-nums text-white">{number.format(stats.plan.credits)}</span>
              </div>
              <div className="flex justify-between">
                <span>Extra credits at $0.03</span>
                <span className="tabular-nums text-white">{number.format(stats.extraCredits)}</span>
              </div>
            </div>
            <p className="mt-8 text-[11px] leading-relaxed text-zinc-500">
              {stats.canEdit
                ? "AI Video & Image Editing is active on this plan."
                : "Upgrade to Ghost Pro to unlock frame-level AI editing."}
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {metric("Studio spend", currency.format(stats.studioSpend), 0)}
            {metric("With BLACK GHOST", currency.format(Math.round(stats.ghostSpend)), 0.04)}
            {metric("Money saved", currency.format(stats.saved), 0.08)}
            {metric("Hours reclaimed", `${number.format(Math.round(stats.hoursSaved))} h`, 0.12)}
            <div className="sm:col-span-2">
              <motion.div
                key={stats.percentage}
                initial={{ opacity: 0, width: "0%" }}
                animate={{ opacity: 1, width: "100%" }}
                transition={{ duration: 0.5 }}
                className="rounded-2xl border border-white/20 bg-gradient-to-r from-white/[0.12] to-white/[0.02] p-6"
              >
                <p className="text-[10px] uppercase tracking-[0.28em] text-zinc-400">Average reduction</p>
                <div className="mt-2 flex items-end justify-between gap-4">
                  <p className="font-display text-4xl text-white sm:text-6xl">{stats.percentage}%</p>
                  <p className="pb-2 text-right text-xs leading-relaxed text-zinc-400">
                    lower cost
                    <br />
                    per finished film
                  </p>
                </div>
              </motion.div>
            </div>
          </div>
        </Panel>
      </div>
    </section>
  );
}
