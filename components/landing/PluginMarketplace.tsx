"use client";

import { useApp } from "@/components/AppProvider";
import { motion } from "framer-motion";
import { PlugZap } from "lucide-react";
import { PLUGINS } from "@/lib/plugins";
import { Panel, SectionHeading } from "@/components/landing/shared";

export function PluginMarketplace() {
  const { plugins, togglePlugin, notify } = useApp();
  const enabled = PLUGINS.filter((plugin) => plugins[plugin.id]).length;

  return (
    <section id="plugins" className="border-b border-white/[0.05] bg-obsidian py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <SectionHeading
            center={false}
            eyebrow="Plugins & extensions"
            title="A studio that grows with your process."
            copy="Switch extensions on or off instantly. Your choices persist in this browser and apply across the studio."
          />
          <div className="shrink-0 rounded-full border border-white/15 px-4 py-2 text-[11px] uppercase tracking-[0.2em] text-zinc-400">
            {enabled} / {PLUGINS.length} active
          </div>
        </div>

        <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {PLUGINS.map((plugin, index) => {
            const active = plugins[plugin.id];
            return (
              <motion.div
                key={plugin.id}
                initial={{ opacity: 0, y: 22 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.55, delay: index * 0.05 }}
              >
                <Panel className={`h-full p-6 transition-colors duration-300 ${active ? "border-white/25" : ""}`}>
                  <div className="flex items-start justify-between gap-4">
                    <span className={`grid h-11 w-11 place-items-center rounded-full border transition-colors ${active ? "border-white/40 bg-white/10 text-white" : "border-white/10 bg-white/[0.02] text-zinc-600"}`}>
                      <PlugZap className="h-4 w-4" strokeWidth={1.5} />
                    </span>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={active}
                      aria-label={`${active ? "Disable" : "Enable"} ${plugin.name}`}
                      onClick={() => {
                        togglePlugin(plugin.id);
                        notify(`${plugin.name} ${active ? "disabled" : "enabled"}`);
                      }}
                      className={`relative h-7 w-12 shrink-0 rounded-full border transition-colors ${active ? "border-white/60 bg-white/25" : "border-white/15 bg-white/[0.03]"}`}
                    >
                      <motion.span
                        layout
                        transition={{ type: "spring", stiffness: 420, damping: 34 }}
                        className={`absolute top-1 h-4 w-4 rounded-full bg-white ${active ? "left-6" : "left-1"}`}
                      />
                    </button>
                  </div>
                  <h3 className="mt-6 font-display text-lg text-white">{plugin.name}</h3>
                  <p className="mt-2 text-xs leading-relaxed text-silver">{plugin.description}</p>
                  <div className="ghost-divider my-5" />
                  <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.22em] text-zinc-600">
                    <span>{plugin.id}</span>
                    <span className={active ? "text-white" : ""}>{active ? "Enabled" : "Disabled"}</span>
                  </div>
                </Panel>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
