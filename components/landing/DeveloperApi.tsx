"use client";

import { useApp } from "@/components/AppProvider";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Copy, Terminal, Zap } from "lucide-react";
import { useState } from "react";
import { Panel, SectionHeading } from "@/components/landing/shared";

type Language = "curl" | "Node.js" | "Python";

const LANGUAGES: Language[] = ["curl", "Node.js", "Python"];

const CODE: Record<Language, string> = {
  curl: `curl -X POST "$BLACK_GHOST_BASE_URL/api/generate-video" \\
  -H "Content-Type: application/json" \\
  -H "Cookie: bg_session=YOUR_SESSION" \\
  -d '{
    "prompt": "a silver coupe crossing rain-soaked asphalt, slow dolly",
    "aspect": "16:9",
    "director": "cinematic-4k",
    "camera": "slow-dolly-in"
  }'`,
  "Node.js": `const response = await fetch("/api/generate-video", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    prompt: "a silver coupe crossing rain-soaked asphalt",
    aspect: "16:9",
    director: "cinematic-4k",
    camera: "slow-dolly-in"
  })
});

const job = await response.json();
console.log(job.media.url);`,
  Python: `import os
import requests

response = requests.post(
    os.environ["BLACK_GHOST_BASE_URL"] + "/api/generate-video",
    json={
        "prompt": "a silver coupe crossing rain-soaked asphalt",
        "aspect": "16:9",
        "director": "cinematic-4k",
        "camera": "slow-dolly-in",
    },
)

print(response.json()["media"]["url"])`,
};

export function DeveloperApi() {
  const { notify } = useApp();
  const [language, setLanguage] = useState<Language>("curl");
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(CODE[language]);
      setCopied(true);
      notify(`${language} example copied to clipboard`);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      notify("Clipboard access is unavailable in this browser");
    }
  };

  return (
    <section id="developers" className="border-b border-white/[0.05] py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHeading
          eyebrow="Developer infrastructure"
          title="Cinema-grade generation, one request away."
          copy="Ship BLACK GHOST into your own product with a small, predictable API and an edge network built for speed."
        />

        <div className="mt-14 grid gap-5 lg:grid-cols-[1.05fr_0.95fr]">
          <Panel className="overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] px-5 py-4">
              <div className="flex flex-wrap gap-1.5" role="group" aria-label="Code language">
                {LANGUAGES.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setLanguage(item)}
                    aria-pressed={language === item}
                    className={`rounded-full px-3.5 py-1.5 text-[11px] transition-colors ${
                      language === item
                        ? "border border-white/50 bg-white/10 text-white"
                        : "border border-transparent text-zinc-500 hover:text-white"
                    }`}
                  >
                    {item}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => void copy()}
                aria-label={`Copy ${language} code example`}
                className="flex items-center gap-2 rounded-full border border-white/15 px-3 py-1.5 text-[10px] uppercase tracking-[0.18em] text-zinc-400 transition-colors hover:border-white/40 hover:text-white"
              >
                {copied ? <Check className="h-3.5 w-3.5" strokeWidth={1.5} /> : <Copy className="h-3.5 w-3.5" strokeWidth={1.5} />}
                {copied ? "Copied" : "Copy"}
              </button>
            </div>
            <div className="ghost-scroll min-h-[330px] overflow-x-auto p-6 sm:p-7">
              <AnimatePresence mode="wait">
                <motion.pre
                  key={language}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.28 }}
                  className="font-mono text-[11px] leading-6 text-zinc-300 sm:text-xs"
                >
                  <code>{CODE[language]}</code>
                </motion.pre>
              </AnimatePresence>
            </div>
          </Panel>

          <div className="grid gap-5">
            <Panel className="relative overflow-hidden p-8">
              <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_80%_10%,rgba(255,255,255,0.1),transparent_55%)]" />
              <div className="relative">
                <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.3em] text-zinc-500">
                  <Zap className="h-3.5 w-3.5 text-white" strokeWidth={1.5} /> Edge latency
                </div>
                <p className="mt-6 font-display text-6xl text-white sm:text-7xl">&lt;18ms</p>
                <p className="mt-3 max-w-sm text-sm leading-relaxed text-silver">
                  Requests are routed to the closest inference edge, so the first frame arrives before
                  your users finish scrolling.
                </p>
              </div>
            </Panel>
            <div className="grid gap-4 sm:grid-cols-2">
              {[
                { icon: Terminal, title: "REST-first", copy: "One POST creates a render. Webhooks deliver the result." },
                { icon: Zap, title: "Autoscaled", copy: "From one test prompt to one million frames, no queue babysitting." },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <Panel key={item.title} className="p-6">
                    <Icon className="h-4 w-4 text-white" strokeWidth={1.5} />
                    <h3 className="mt-5 font-display text-base text-white">{item.title}</h3>
                    <p className="mt-2 text-xs leading-relaxed text-silver">{item.copy}</p>
                  </Panel>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
