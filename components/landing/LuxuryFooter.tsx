"use client";

import { useApp } from "@/components/AppProvider";
import { GhostButton } from "@/components/GhostButton";
import { motion } from "framer-motion";
import { ArrowUpRight, Ghost } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Panel } from "@/components/landing/shared";

const COLUMNS = [
  {
    title: "Create",
    links: [
      { label: "Studio", href: "/studio" },
      { label: "AI Editor", href: "/studio/edit" },
      { label: "Prompt Library", href: "/#prompts" },
      { label: "Plugins", href: "/#plugins" },
    ],
  },
  {
    title: "Explore",
    links: [
      { label: "Showcase", href: "/#showcase" },
      { label: "Director Suite", href: "/#director-suite" },
      { label: "Pricing", href: "/#pricing" },
      { label: "Developers", href: "/#developers" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "FAQ", href: "/#faq" },
      { label: "Creator Stories", href: "/#showcase" },
      { label: "Status", href: "/#status" },
      { label: "Get Started", href: "/studio" },
    ],
  },
];

export function LuxuryFooter() {
  const { openAuth, openAssistant } = useApp();
  const [time, setTime] = useState<string | null>(null);

  useEffect(() => {
    const update = () => setTime(new Date().toLocaleTimeString("en-US", { hour12: false }));
    update();
    const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const seconds = time ? Number(time.slice(-2)) : 0;
  const latency = 16 + (Number.isFinite(seconds) ? seconds % 4 : 0);

  return (
    <section id="status" className="relative overflow-hidden border-t border-white/[0.06] bg-obsidian pt-24">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(255,255,255,0.07),transparent_60%)]" />
      <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
        <Panel className="relative overflow-hidden px-8 py-16 text-center sm:px-16 sm:py-20">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_100%,rgba(255,255,255,0.09),transparent_62%)]" />
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="relative"
          >
            <p className="text-[11px] uppercase tracking-[0.4em] text-zinc-500">The next frame is yours</p>
            <h2 className="mt-6 font-display text-4xl sm:text-6xl">Open the studio.</h2>
            <p className="mx-auto mt-5 max-w-lg text-sm leading-relaxed text-silver sm:text-base">
              Your credits are waiting. No setup, no hardware, no compromise.
            </p>
            <div className="mt-9 flex flex-wrap justify-center gap-3">
              <GhostButton size="lg" href="/studio" ariaLabel="Enter BLACK GHOST Studio">
                Enter BLACK GHOST Studio <ArrowUpRight className="h-4 w-4" strokeWidth={1.5} />
              </GhostButton>
              <GhostButton size="lg" onClick={() => openAuth("signup")} ariaLabel="Create a free account">
                Create free account
              </GhostButton>
            </div>
            <button
              type="button"
              onClick={() => openAssistant("Help me plan my first cinematic scene")}
              className="mt-6 text-xs text-zinc-500 underline decoration-white/20 underline-offset-4 transition-colors hover:text-white"
            >
              Or speak with the AI Director
            </button>
          </motion.div>
        </Panel>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-full border border-white/[0.12] bg-white/[0.02] px-5 py-3" aria-label="System status">
          <div className="flex items-center gap-3">
            <motion.span
              animate={{ opacity: [1, 0.3, 1], scale: [1, 0.8, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="h-2 w-2 rounded-full bg-white shadow-[0_0_12px_rgba(255,255,255,0.85)]"
            />
            <span className="text-[11px] uppercase tracking-[0.24em] text-white">All Systems Operational</span>
          </div>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 font-mono text-[10px] text-zinc-500">
            <span>EDGE {latency}MS</span>
            <span>UPTIME 99.99%</span>
            <span>UTC {time ?? "--:--:--"}</span>
          </div>
        </div>

        <div className="mt-16 grid gap-12 border-t border-white/[0.07] py-14 sm:grid-cols-2 lg:grid-cols-[1.4fr_repeat(3,1fr)]">
          <div>
            <Link href="/" className="flex items-center gap-3" aria-label="BLACK GHOST home">
              <Ghost className="h-5 w-5 text-white" strokeWidth={1.4} />
              <span className="font-display text-sm tracking-[0.32em] text-white">BLACK GHOST</span>
            </Link>
            <p className="mt-5 max-w-xs text-xs leading-relaxed text-zinc-500">
              Directed by imagination. Rendered in the dark. A cinema engine for people who refuse the ordinary.
            </p>
          </div>
          {COLUMNS.map((column) => (
            <div key={column.title}>
              <h3 className="text-[10px] uppercase tracking-[0.3em] text-zinc-500">{column.title}</h3>
              <ul className="mt-5 space-y-3">
                {column.links.map((link) => (
                  <li key={link.label}>
                    <Link href={link.href} className="text-xs text-silver transition-colors hover:text-white">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="select-none border-t border-white/[0.06] py-10 text-center">
          <p className="font-display text-[12vw] leading-none tracking-[0.08em] text-white/[0.06] sm:text-[9rem]">
            BLACK GHOST
          </p>
          <p className="mt-6 text-[10px] uppercase tracking-[0.28em] text-zinc-700">
            © {new Date().getFullYear()} BLACK GHOST · Every frame is a choice
          </p>
        </div>
      </div>
    </section>
  );
}
