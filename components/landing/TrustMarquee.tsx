"use client";

import { motion } from "framer-motion";

const BRANDS = [
  "AURUM FILMS",
  "NOIR HOUSE",
  "VANTAGE",
  "MONOLITH STUDIO",
  "NORTH//FRAME",
  "OBSCURA",
  "HALO & CO.",
  "SILVERLINE",
  "ATELIER 09",
  "BLACKBOX",
];

export function TrustMarquee() {
  return (
    <section className="relative border-b border-white/[0.05] py-16" aria-label="Trusted by creative teams">
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-24 bg-gradient-to-r from-void to-transparent sm:w-48" />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-24 bg-gradient-to-l from-void to-transparent sm:w-48" />
      <p className="mb-8 text-center text-[10px] uppercase tracking-[0.42em] text-zinc-600">
        Trusted by teams who refuse the ordinary
      </p>
      <div className="overflow-hidden">
        <motion.div
          className="flex w-max items-center gap-14 whitespace-nowrap"
          animate={{ x: ["0%", "-50%"] }}
          transition={{ duration: 34, ease: "linear", repeat: Infinity }}
        >
          {[...BRANDS, ...BRANDS].map((brand, index) => (
            <span
              key={`${brand}-${index}`}
              className="font-display text-sm uppercase tracking-[0.3em] text-zinc-600 transition-colors duration-300 hover:text-white sm:text-base"
            >
              {brand}
            </span>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
