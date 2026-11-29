"use client";

import { Check, Sparkles } from "lucide-react";
import { useState } from "react";
import { useApp, type BillingCycle } from "@/components/AppProvider";
import { GhostButton } from "@/components/GhostButton";
import { Reveal } from "@/components/Reveal";
import { formatNumber } from "@/lib/format";
import { PLANS } from "@/lib/plans";

export function Pricing() {
  const { openCheckout } = useApp();
  const [cycle, setCycle] = useState<BillingCycle>("monthly");

  return (
    <section id="pricing" className="relative border-t border-white/[0.05] py-24 sm:py-32">
      <div className="pointer-events-none absolute left-1/2 top-1/3 h-[32rem] w-[52rem] -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse,rgba(255,255,255,0.05),transparent_70%)] blur-3xl" />
      <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
        <Reveal className="text-center">
          <p className="text-[11px] uppercase tracking-[0.35em] text-zinc-500">Membership</p>
          <h2 className="mt-4 font-display text-3xl sm:text-5xl">Choose your level of obsession.</h2>
          <p className="mx-auto mt-5 max-w-xl text-sm leading-relaxed text-silver sm:text-base">
            Start free with 100 credits. Upgrade instantly for unlimited cinematic freedom.
          </p>
        </Reveal>

        <div className="mt-10 flex justify-center">
          <div className="inline-flex items-center gap-1 rounded-full border border-white/[0.12] bg-white/[0.03] p-1">
            {(["monthly", "yearly"] as const).map((option) => (
              <button
                key={option}
                type="button"
                aria-pressed={cycle === option}
                onClick={() => setCycle(option)}
                className={`rounded-full px-5 py-2 text-[11px] uppercase tracking-[0.2em] transition-colors ${
                  cycle === option ? "bg-white text-black" : "text-zinc-400 hover:text-white"
                }`}
              >
                {option}
                {option === "yearly" ? <span className="ml-2 opacity-70">save $5/mo</span> : null}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
          {PLANS.map((plan, index) => {
            const card = (
              <div className="flex h-full flex-col p-6">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-display text-base tracking-wide">{plan.name}</h3>
                    <p className="mt-2 min-h-[2.5rem] text-xs leading-relaxed text-zinc-500">{plan.tagline}</p>
                  </div>
                  {plan.popular ? (
                    <span className="rounded-full border border-white/25 bg-white px-2.5 py-1 text-[9px] font-semibold uppercase tracking-widest text-black">
                      Most Popular
                    </span>
                  ) : null}
                </div>
                <div className="mt-6 flex items-end gap-1">
                  <span className="font-display text-3xl">
                    ${cycle === "yearly" ? plan.yearlyPrice : plan.price}
                  </span>
                  <span className="pb-1 text-xs text-zinc-500">/mo</span>
                </div>
                <div className="mt-3 inline-flex w-fit items-center gap-2 rounded-full border border-white/[0.08] bg-white/[0.03] px-3 py-1.5 text-xs text-zinc-300">
                  <Sparkles className="h-3 w-3 text-white" />
                  {formatNumber(plan.credits)} credits
                </div>
                <p className="mt-2 text-[10px] uppercase tracking-widest text-zinc-600">
                  {cycle === "yearly" ? "billed annually" : "billed monthly"}
                </p>
                <div className="ghost-divider my-6" />
                <ul className="flex-1 space-y-3">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-2.5 text-xs leading-relaxed text-silver">
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-zinc-500" />
                      {feature}
                    </li>
                  ))}
                </ul>
                <GhostButton className="mt-7 w-full" size="sm" onClick={() => openCheckout(plan, cycle)}>
                  Choose {plan.name.replace("Ghost ", "")}
                </GhostButton>
              </div>
            );

            return (
              <Reveal key={plan.id} delay={index * 0.06} className="h-full">
                <div
                  className={`glass h-full rounded-[1.75rem] shadow-glass card-hover ${
                    plan.popular
                      ? "border-white/25 hover:shadow-[0_0_40px_rgba(255,255,255,0.14)]"
                      : "hover:border-white/25"
                  }`}
                >
                  {card}
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
