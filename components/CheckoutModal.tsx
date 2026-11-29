"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Check, CreditCard, Lock, ShieldCheck, Sparkles, X } from "lucide-react";
import { useState } from "react";
import { useApp } from "@/components/AppProvider";
import { GhostButton } from "@/components/GhostButton";
import { formatNumber } from "@/lib/format";
import { CREDIT_COSTS } from "@/lib/plans";

type PaymentMethod = "card" | "apple" | "google" | "link";

const METHODS: { id: PaymentMethod; label: string; mark: string }[] = [
  { id: "card", label: "Credit Card", mark: "CC" },
  { id: "apple", label: "Apple Pay", mark: "A" },
  { id: "google", label: "Google Pay", mark: "G" },
  { id: "link", label: "Link", mark: "L" },
];

export function CheckoutModal() {
  const { checkoutPlan, checkoutCycle, closeCheckout, refresh, notify } = useApp();
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [method, setMethod] = useState<PaymentMethod>("card");
  const [email, setEmail] = useState("");

  if (!checkoutPlan) return null;

  const yearly = checkoutCycle === "yearly";
  const price = yearly ? checkoutPlan.yearlyPrice : checkoutPlan.price;

  const confirm = async () => {
    setBusy(true);
    try {
      const response = await fetch("/api/credits/topup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ planId: checkoutPlan.id, cycle: checkoutCycle }),
      });
      const data = (await response.json()) as { error?: string; added?: number };
      if (!response.ok) throw new Error(data.error ?? "Top-up failed.");
      await refresh();
      setDone(true);
      notify(`${formatNumber(data.added ?? checkoutPlan.credits)} credits added to your account.`);
    } catch (cause) {
      notify(cause instanceof Error ? cause.message : "Top-up failed.");
    } finally {
      setBusy(false);
    }
  };

  const close = () => {
    setDone(false);
    setMethod("card");
    setEmail("");
    closeCheckout();
  };

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-[70] grid place-items-center overflow-y-auto bg-black/85 px-4 py-8 backdrop-blur-xl"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={close}
      >
        <motion.div
          className="glass w-full max-w-5xl overflow-hidden rounded-[2rem] shadow-glass"
          initial={{ opacity: 0, scale: 0.97, y: 14 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.98, y: 8 }}
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          onClick={(event) => event.stopPropagation()}
        >
          <div className="flex items-center justify-between border-b border-white/[0.08] px-6 py-5 sm:px-9">
            <div>
              <p className="text-[10px] uppercase tracking-[0.38em] text-zinc-500">BLACK GHOST SECURE CHECKOUT</p>
              <p className="mt-1 text-xs text-zinc-400">Demo subscription · no real charge</p>
            </div>
            <button type="button" onClick={close} className="text-zinc-500 hover:text-white" aria-label="Close checkout">
              <X className="h-5 w-5" />
            </button>
          </div>

          {done ? (
            <div className="px-6 py-20 text-center sm:px-9">
              <div className="mx-auto grid h-16 w-16 place-items-center rounded-full border border-white/30 bg-white/[0.06]">
                <Check className="h-7 w-7 text-white" />
              </div>
              <h2 className="mt-6 font-display text-3xl">Subscription activated</h2>
              <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-silver">
                {checkoutPlan.name} is live. {formatNumber(checkoutPlan.credits)} credits are ready in your studio.
              </p>
              <GhostButton className="mt-8 px-8" onClick={close}>
                Enter the studio
              </GhostButton>
            </div>
          ) : (
            <div className="grid lg:grid-cols-[0.92fr_1.08fr]">
              <div className="border-b border-white/[0.08] bg-white/[0.02] p-6 sm:p-9 lg:border-b-0 lg:border-r">
                <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.3em] text-zinc-500">
                  <Sparkles className="h-3 w-3 text-white" />
                  Order summary
                </div>
                <h2 className="mt-5 font-display text-3xl text-white">{checkoutPlan.name}</h2>
                <p className="mt-2 text-sm text-silver">{checkoutPlan.tagline}</p>

                <div className="mt-8 rounded-2xl border border-white/10 bg-black/40 p-5">
                  <div className="flex items-end justify-between gap-4">
                    <div>
                      <p className="text-xs uppercase tracking-widest text-zinc-500">
                        {yearly ? "Billed yearly" : "Billed monthly"}
                      </p>
                      <p className="mt-1 text-xs text-zinc-500">per month</p>
                    </div>
                    <p className="font-display text-4xl text-white">${price}</p>
                  </div>
                  <div className="ghost-divider my-5" />
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-silver">Credits on delivery</span>
                    <span className="font-semibold text-white">{formatNumber(checkoutPlan.credits)}</span>
                  </div>
                  <div className="mt-3 flex items-center justify-between text-sm">
                    <span className="text-silver">Renewal</span>
                    <span className="font-semibold text-white">{yearly ? "Annual" : "Monthly"}</span>
                  </div>
                </div>

                <ul className="mt-6 space-y-3">
                  {checkoutPlan.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-3 text-sm text-silver">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-zinc-400" />
                      {feature}
                    </li>
                  ))}
                </ul>

                <div className="mt-8 grid grid-cols-3 gap-2 text-center text-[10px] uppercase tracking-widest text-zinc-500">
                  <div className="rounded-xl border border-white/[0.08] py-2.5">
                    <p className="text-xs font-semibold text-white">{CREDIT_COSTS.image}</p>
                    <p className="mt-1">Image</p>
                  </div>
                  <div className="rounded-xl border border-white/[0.08] py-2.5">
                    <p className="text-xs font-semibold text-white">{CREDIT_COSTS.video}</p>
                    <p className="mt-1">Video</p>
                  </div>
                  <div className="rounded-xl border border-white/[0.08] py-2.5">
                    <p className="text-xs font-semibold text-white">{CREDIT_COSTS.edit}</p>
                    <p className="mt-1">Edit</p>
                  </div>
                </div>
              </div>

              <div className="p-6 sm:p-9">
                <div className="flex items-center gap-2">
                  <CreditCard className="h-4 w-4 text-white" />
                  <h3 className="font-display text-lg text-white">Payment method</h3>
                </div>

                <div className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {METHODS.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setMethod(item.id)}
                      className={`rounded-xl border px-2 py-3 text-center transition-colors ${
                        method === item.id
                          ? "border-white/40 bg-white/[0.08] text-white"
                          : "border-white/[0.09] bg-white/[0.02] text-zinc-400 hover:border-white/25 hover:text-white"
                      }`}
                    >
                      <span className="mx-auto grid h-6 w-6 place-items-center rounded-full border border-white/15 text-[9px] font-semibold">
                        {item.mark}
                      </span>
                      <span className="mt-2 block text-[10px]">{item.label}</span>
                    </button>
                  ))}
                </div>

                <div className="mt-7 space-y-4">
                  <div>
                    <label className="mb-2 block text-xs uppercase tracking-widest text-zinc-500">Billing email</label>
                    <input
                      className="ghost-input px-4 py-3 text-sm"
                      type="email"
                      placeholder="billing@studio.com"
                      value={email}
                      onChange={(event) => setEmail(event.target.value)}
                    />
                  </div>

                  {method === "card" ? (
                    <>
                      <div>
                        <label className="mb-2 block text-xs uppercase tracking-widest text-zinc-500">Card number</label>
                        <input className="ghost-input px-4 py-3 text-sm" inputMode="numeric" placeholder="4242 4242 4242 4242" />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="mb-2 block text-xs uppercase tracking-widest text-zinc-500">Expiry</label>
                          <input className="ghost-input px-4 py-3 text-sm" placeholder="MM / YY" />
                        </div>
                        <div>
                          <label className="mb-2 block text-xs uppercase tracking-widest text-zinc-500">CVC</label>
                          <input className="ghost-input px-4 py-3 text-sm" inputMode="numeric" placeholder="123" />
                        </div>
                      </div>
                    </>
                  ) : (
                    <div className="rounded-2xl border border-white/[0.09] bg-white/[0.02] p-5 text-sm text-silver">
                      {METHODS.find((item) => item.id === method)?.label} will be used as the demo payment method. No
                      redirect and no real charge will occur.
                    </div>
                  )}
                </div>

                <div className="mt-7 flex items-start gap-2 text-xs leading-relaxed text-zinc-500">
                  <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-zinc-400" />
                  Encrypted demo checkout. Webhook-ready for Lemon Squeezy or Stripe in production.
                </div>

                <GhostButton className="mt-7 w-full py-3.5" onClick={confirm} disabled={busy}>
                  {busy ? "Activating..." : "Complete Demo Subscription"}
                </GhostButton>

                <p className="mt-4 flex items-center justify-center gap-2 text-[11px] text-zinc-500">
                  <Lock className="h-3 w-3" />
                  You can cancel or upgrade any time from Billing.
                </p>
              </div>
            </div>
          )}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
