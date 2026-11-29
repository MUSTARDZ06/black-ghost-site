"use client";

import { motion } from "framer-motion";
import {
  ArrowUpRight,
  Check,
  CreditCard,
  Loader2,
  Mail,
  ShieldCheck,
  Sparkles,
  Wallet,
} from "lucide-react";
import { useEffect, useState } from "react";
import { useApp } from "@/components/AppProvider";
import { GhostButton } from "@/components/GhostButton";
import { Navbar } from "@/components/Navbar";
import { Reveal } from "@/components/Reveal";
import { CreditUsageMeter } from "@/components/billing/CreditUsageMeter";
import { InvoiceTable } from "@/components/billing/InvoiceTable";
import { formatNumber } from "@/lib/format";
import { FREE_CREDITS, PLANS, TOP_UP_PACKS, findPlanByTier } from "@/lib/plans";

export function BillingDashboard() {
  const { credits, loading, notify, openCheckout, planTier, refresh, user } = useApp();
  const tier = user?.tier ?? planTier;
  const plan = findPlanByTier(tier);
  const planName = plan?.name ?? "Ghost Free";
  const [autoRecharge, setAutoRecharge] = useState(user?.autoRecharge ?? false);
  const [busyPack, setBusyPack] = useState<string | null>(null);
  const [busyRecharge, setBusyRecharge] = useState(false);

  useEffect(() => {
    setAutoRecharge(user?.autoRecharge ?? false);
  }, [user?.autoRecharge]);

  const toggleAutoRecharge = async () => {
    const next = !autoRecharge;
    setBusyRecharge(true);
    try {
      const response = await fetch("/api/billing/auto-recharge", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ enabled: next }),
      });
      const data = (await response.json()) as {
        ok?: boolean;
        autoRecharge?: boolean;
        error?: string;
      };
      if (!response.ok || !data.ok) throw new Error(data.error ?? "Could not update auto-recharge.");
      setAutoRecharge(data.autoRecharge ?? next);
      await refresh();
      notify(`Auto-recharge ${next ? "enabled" : "disabled"}.`);
    } catch (cause) {
      notify(cause instanceof Error ? cause.message : "Could not update auto-recharge.");
    } finally {
      setBusyRecharge(false);
    }
  };

  const buyPack = async (packId: string) => {
    setBusyPack(packId);
    try {
      const response = await fetch("/api/credits/topup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ packId }),
      });
      const data = (await response.json()) as {
        ok?: boolean;
        added?: number;
        error?: string;
      };
      if (!response.ok || !data.ok) throw new Error(data.error ?? "Top-up could not be completed.");
      await refresh();
      notify(`${formatNumber(data.added ?? 0)} credits added to your balance.`);
    } catch (cause) {
      notify(cause instanceof Error ? cause.message : "Top-up could not be completed.");
    } finally {
      setBusyPack(null);
    }
  };

  return (
    <main className="min-h-screen bg-void">
      <Navbar />
      <div className="mx-auto max-w-7xl px-5 pb-24 pt-12 sm:px-8">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div>
            <p className="text-[11px] uppercase tracking-[0.35em] text-zinc-500">Account</p>
            <h1 className="mt-3 font-display text-3xl sm:text-5xl">Billing, in plain sight.</h1>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-silver">
              Your plan, credits, invoices, and payment details in one controlled place.
            </p>
          </div>
          <div className="glass rounded-2xl px-5 py-4">
            <p className="text-[10px] uppercase tracking-widest text-zinc-500">Current balance</p>
            <p className="font-display text-2xl tabular-nums">{formatNumber(credits)} credits</p>
          </div>
        </div>

        {loading ? (
          <div className="glass mt-10 grid place-items-center rounded-3xl px-6 py-16 text-sm text-zinc-500">
            <Loader2 className="mb-3 h-5 w-5 animate-spin" /> Loading billing details...
          </div>
        ) : (
          <div className="mt-10 space-y-10">
            <div className="grid gap-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
              <Reveal>
                <div className="glass h-full rounded-3xl p-6 shadow-glass sm:p-7">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-[10px] uppercase tracking-[0.3em] text-zinc-500">Current plan</p>
                      <h2 className="mt-3 font-display text-3xl">{planName}</h2>
                      <p className="mt-2 text-sm leading-relaxed text-silver">
                        {plan?.tagline ?? "Start free with 100 credits and upgrade any time."}
                      </p>
                    </div>
                    <span className="rounded-full border border-white/15 bg-white/[0.04] px-3 py-1.5 text-[10px] uppercase tracking-widest text-zinc-300">
                      Active
                    </span>
                  </div>
                  <div className="mt-7 flex items-end gap-2">
                    <span className="font-display text-4xl">${plan?.price ?? 0}</span>
                    <span className="pb-1 text-xs text-zinc-500">/ month</span>
                  </div>
                  <p className="mt-2 text-[11px] text-zinc-600">
                    {plan
                      ? `Billed monthly · renews on the 1st · $${formatNumber(plan.yearlyPrice)}/mo when paid yearly`
                      : "Free forever · no renewal · upgrade whenever you are ready"}
                  </p>
                  <div className="ghost-divider my-6" />
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-[10px] uppercase tracking-widest text-zinc-600">Included credits</p>
                      <p className="mt-1 font-display text-xl tabular-nums">
                        {formatNumber(plan?.credits ?? FREE_CREDITS)}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] uppercase tracking-widest text-zinc-600">Billing cycle</p>
                      <p className="mt-1 font-display text-xl">{plan ? "Monthly" : "None"}</p>
                    </div>
                  </div>
                </div>
              </Reveal>
              <Reveal delay={0.08}>
                <CreditUsageMeter credits={credits} total={plan?.credits ?? FREE_CREDITS} planName={planName} />
              </Reveal>
            </div>

            <Reveal>
              <div className="glass rounded-3xl p-6 sm:p-7">
                <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
                  <div className="flex items-start gap-4">
                    <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-white/10 bg-white/[0.03]">
                      <Wallet className="h-5 w-5 text-white" strokeWidth={1.5} />
                    </div>
                    <div>
                      <h2 className="font-display text-xl">Auto-recharge</h2>
                      <p className="mt-1 max-w-xl text-xs leading-relaxed text-zinc-500">
                        Adds 1,000 credits for $29 when your balance runs low, so a scene never waits for a top-up.
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-[10px] uppercase tracking-widest text-zinc-500">
                      {autoRecharge ? "On" : "Off"}
                    </span>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={autoRecharge}
                      aria-label="Auto-recharge"
                      disabled={busyRecharge}
                      onClick={() => void toggleAutoRecharge()}
                      className={`relative h-7 w-12 shrink-0 rounded-full border transition-colors disabled:opacity-50 ${
                        autoRecharge ? "border-white/50 bg-white/15" : "border-white/15 bg-white/[0.03]"
                      }`}
                    >
                      {busyRecharge ? (
                        <Loader2 className="absolute left-3.5 top-1.5 h-4 w-4 animate-spin text-white" />
                      ) : (
                        <motion.span
                          className="absolute top-1 h-4 w-4 rounded-full bg-white"
                          animate={{ left: autoRecharge ? 26 : 4 }}
                          transition={{ type: "spring", stiffness: 420, damping: 32 }}
                        />
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </Reveal>

            <section>
              <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
                <div>
                  <p className="text-[10px] uppercase tracking-[0.3em] text-zinc-500">Credit top-up</p>
                  <h2 className="mt-2 font-display text-2xl">Fuel for the next cut.</h2>
                </div>
                <p className="text-[10px] uppercase tracking-widest text-zinc-600">One-time purchase</p>
              </div>
              <div className="grid gap-5 sm:grid-cols-3">
                {TOP_UP_PACKS.map((pack, index) => (
                  <Reveal key={pack.id} delay={index * 0.06} className="h-full">
                    <div className="glass flex h-full flex-col rounded-3xl p-6">
                      <div className="flex items-center justify-between">
                        <Sparkles className="h-4 w-4 text-white" strokeWidth={1.5} />
                        <span className="text-[10px] uppercase tracking-widest text-zinc-600">Pack</span>
                      </div>
                      <h3 className="mt-6 font-display text-xl">{pack.name}</h3>
                      <p className="mt-1 text-xs text-zinc-500">{formatNumber(pack.credits)} credits</p>
                      <p className="mt-5 font-display text-3xl">${pack.price}</p>
                      <GhostButton
                        className="mt-6 w-full"
                        size="sm"
                        disabled={busyPack !== null}
                        onClick={() => void buyPack(pack.id)}
                      >
                        {busyPack === pack.id ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Wallet className="h-3.5 w-3.5" />
                        )}
                        {busyPack === pack.id ? "Adding credits..." : "Add credits"}
                      </GhostButton>
                    </div>
                  </Reveal>
                ))}
              </div>
            </section>

            <section>
              <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
                <div>
                  <p className="text-[10px] uppercase tracking-[0.3em] text-zinc-500">Plans</p>
                  <h2 className="mt-2 font-display text-2xl">Elevate the work.</h2>
                </div>
                <p className="text-[10px] uppercase tracking-widest text-zinc-600">Upgrade or switch any time</p>
              </div>
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
                {PLANS.map((item, index) => {
                  const current = item.tier === tier;
                  return (
                    <Reveal key={item.id} delay={index * 0.05} className="h-full">
                      <div
                        className={`glass flex h-full flex-col rounded-3xl p-6 transition-colors ${
                          current ? "border-white/35" : "hover:border-white/25"
                        }`}
                      >
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <h3 className="font-display text-base tracking-wide">{item.name}</h3>
                          {current ? (
                            <span className="rounded-full border border-white/25 px-2 py-1 text-[9px] uppercase tracking-widest text-zinc-300">
                              Current
                            </span>
                          ) : item.popular ? (
                            <span className="rounded-full bg-white px-2.5 py-1 text-[9px] font-semibold uppercase tracking-widest text-black">
                              Popular
                            </span>
                          ) : null}
                        </div>
                        <p className="mt-3 min-h-[2.5rem] text-xs leading-relaxed text-zinc-500">{item.tagline}</p>
                        <div className="mt-5 flex items-end gap-1">
                          <span className="font-display text-3xl">${item.price}</span>
                          <span className="pb-1 text-[11px] text-zinc-500">/mo</span>
                        </div>
                        <div className="ghost-divider my-5" />
                        <ul className="flex-1 space-y-2.5">
                          {item.features.map((feature) => (
                            <li key={feature} className="flex items-start gap-2.5 text-xs leading-relaxed text-silver">
                              <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-zinc-500" strokeWidth={1.5} />
                              {feature}
                            </li>
                          ))}
                        </ul>
                        <GhostButton
                          className="mt-6 w-full"
                          size="sm"
                          onClick={() => openCheckout(item)}
                        >
                          {current ? "Manage plan" : `Choose ${item.name.replace("Ghost ", "")}`}
                        </GhostButton>
                      </div>
                    </Reveal>
                  );
                })}
              </div>
            </section>

            <Reveal>
              <InvoiceTable />
            </Reveal>

            <section>
              <div className="mb-5">
                <p className="text-[10px] uppercase tracking-[0.3em] text-zinc-500">Billing portal</p>
                <h2 className="mt-2 font-display text-2xl">The details that matter.</h2>
              </div>
              <div className="grid gap-5 lg:grid-cols-3">
                <div className="glass rounded-3xl p-6">
                  <CreditCard className="h-5 w-5 text-white" strokeWidth={1.5} />
                  <h3 className="mt-5 font-display text-lg">Payment method</h3>
                  <p className="mt-2 text-sm text-zinc-300">Visa ending in 4242</p>
                  <p className="mt-1 text-[11px] text-zinc-600">Expires 08/29 · Billing zip 10001</p>
                  <GhostButton
                    className="mt-6 w-full"
                    size="sm"
                    onClick={() => notify("Payment method updates open in the secure portal.")}
                  >
                    Update payment method
                  </GhostButton>
                </div>
                <div className="glass rounded-3xl p-6">
                  <Mail className="h-5 w-5 text-white" strokeWidth={1.5} />
                  <h3 className="mt-5 font-display text-lg">Billing email</h3>
                  <p className="mt-2 break-all text-sm text-zinc-300">{user?.email ?? "No billing email on file"}</p>
                  <p className="mt-1 text-[11px] text-zinc-600">Invoices and receipts are sent here.</p>
                  <GhostButton
                    className="mt-6 w-full"
                    size="sm"
                    onClick={() => notify("Billing email changes open in the secure portal.")}
                  >
                    Edit billing email
                  </GhostButton>
                </div>
                <div className="glass rounded-3xl p-6">
                  <ShieldCheck className="h-5 w-5 text-white" strokeWidth={1.5} />
                  <h3 className="mt-5 font-display text-lg">Subscription</h3>
                  <p className="mt-2 text-sm text-zinc-300">{planName}</p>
                  <p className="mt-1 text-[11px] text-zinc-600">Cancel, pause, or change your cadence.</p>
                  <GhostButton
                    className="mt-6 w-full"
                    size="sm"
                    onClick={() => notify("Subscription management opens in the secure portal.")}
                  >
                    <ArrowUpRight className="h-3.5 w-3.5" /> Manage subscription
                  </GhostButton>
                </div>
              </div>
            </section>
          </div>
        )}
      </div>
    </main>
  );
}
