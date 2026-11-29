"use client";

import { motion } from "framer-motion";
import { formatNumber } from "@/lib/format";

export function CreditUsageMeter({
  credits,
  total,
  planName,
}: {
  credits: number;
  total: number;
  planName: string;
}) {
  const budget = total > 0 ? total : 100;
  const used = Math.max(0, budget - credits);
  const percent = Math.min(100, Math.round((used / budget) * 100));

  return (
    <div className="glass rounded-3xl p-6 sm:p-7">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-[10px] uppercase tracking-[0.3em] text-zinc-500">Credit usage meter</p>
          <p className="mt-3 font-display text-2xl">
            {formatNumber(used)}{" "}
            <span className="font-sans text-xs text-zinc-500">used of {formatNumber(budget)}</span>
          </p>
        </div>
        <span className="rounded-full border border-white/15 bg-white/[0.04] px-3 py-1.5 text-xs font-semibold tabular-nums text-white">
          {percent}%
        </span>
      </div>
      <div
        role="progressbar"
        aria-label="Credits used"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
        className="mt-6 h-2 w-full overflow-hidden rounded-full bg-white/[0.06]"
      >
        <motion.div
          className="h-full rounded-full bg-white"
          initial={{ width: 0 }}
          animate={{ width: `${percent}%` }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        />
      </div>
      <div className="mt-3 flex flex-wrap justify-between gap-2 text-[10px] uppercase tracking-widest text-zinc-600">
        <span>{formatNumber(credits)} remaining</span>
        <span>{planName} allocation</span>
      </div>
    </div>
  );
}
