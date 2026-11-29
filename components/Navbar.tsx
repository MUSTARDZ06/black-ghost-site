"use client";

import { ChevronDown, Ghost, LifeBuoy, Plug, Search } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useApp } from "@/components/AppProvider";
import { GhostButton } from "@/components/GhostButton";
import { formatNumber } from "@/lib/format";
import { PLUGINS } from "@/lib/plugins";

const LINKS = [
  { label: "Studio", href: "/studio" },
  { label: "Editor", href: "/studio/edit" },
  { label: "Pricing", href: "/#pricing" },
];

export function Navbar() {
  const router = useRouter();
  const { credits, openAuth, openAssistant, user, plugins, togglePlugin } = useApp();
  const [menuOpen, setMenuOpen] = useState(false);
  const [pluginsOpen, setPluginsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const pluginsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const close = (event: MouseEvent) => {
      if (pluginsRef.current && !pluginsRef.current.contains(event.target as Node)) {
        setPluginsOpen(false);
      }
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  const submitSearch = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const value = query.trim();
    router.push(value ? `/studio?prompt=${encodeURIComponent(value)}` : "/studio");
    setQuery("");
    setMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-white/[0.08] bg-black/70 backdrop-blur-2xl">
      <div className="mx-auto flex h-[76px] max-w-[1600px] items-center gap-4 px-4 sm:px-6 xl:px-8">
        <Link href="/" className="group flex shrink-0 items-center gap-3" aria-label="BLACK GHOST home">
          <span className="grid h-9 w-9 place-items-center rounded-full border border-white/10 bg-white/[0.03] transition-colors group-hover:border-white/25">
            <Ghost className="h-4 w-4 text-white" strokeWidth={1.5} />
          </span>
          <span className="hidden font-display text-sm font-semibold tracking-[0.28em] text-white sm:inline">
            BLACK GHOST
          </span>
        </Link>

        <nav className="hidden items-center gap-6 lg:flex">
          {LINKS.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              className="text-xs uppercase tracking-widest text-silver transition-colors hover:text-white"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <form onSubmit={submitSearch} className="relative hidden flex-1 md:block">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="We can do what the blue genie can't do"
            aria-label="Search BLACK GHOST"
            className="ghost-input h-10 pl-11 pr-24 text-xs"
          />
          <div ref={pluginsRef} className="absolute right-1.5 top-1/2 -translate-y-1/2">
            <button
              type="button"
              onClick={() => setPluginsOpen((open) => !open)}
              className="flex h-7 items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3 text-[10px] uppercase tracking-widest text-zinc-300 transition-colors hover:border-white/25 hover:text-white"
              aria-expanded={pluginsOpen}
              aria-label="Plugins"
            >
              <Plug className="h-3 w-3" />
              Plugins
              <ChevronDown className={`h-3 w-3 transition-transform ${pluginsOpen ? "rotate-180" : ""}`} />
            </button>
            {pluginsOpen ? (
              <div className="glass absolute right-0 top-10 z-50 w-80 rounded-2xl p-2 shadow-glass">
                <p className="px-3 py-2 text-[10px] uppercase tracking-[0.3em] text-zinc-500">Extensions</p>
                {PLUGINS.map((plugin) => (
                  <button
                    key={plugin.id}
                    type="button"
                    onClick={() => togglePlugin(plugin.id)}
                    className="flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left transition-colors hover:bg-white/[0.04]"
                  >
                    <span>
                      <span className="block text-xs text-white">{plugin.name}</span>
                      <span className="block text-[10px] text-zinc-500">{plugin.description}</span>
                    </span>
                    <span
                      className={`relative h-5 w-9 rounded-full border transition-colors ${
                        plugins[plugin.id] ? "border-white bg-white/20" : "border-white/15 bg-white/[0.03]"
                      }`}
                    >
                      <span
                        className={`absolute top-0.5 h-3.5 w-3.5 rounded-full bg-white transition-all ${
                          plugins[plugin.id] ? "left-[18px]" : "left-0.5"
                        }`}
                      />
                    </span>
                  </button>
                ))}
              </div>
            ) : null}
          </div>
        </form>

        <div className="ml-auto flex shrink-0 items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={() => openAssistant("Help me with BLACK GHOST")}
            className="hidden h-9 w-9 place-items-center rounded-full border border-white/10 text-silver transition-colors hover:border-white/25 hover:text-white xl:grid"
            aria-label="AI support"
          >
            <LifeBuoy className="h-4 w-4" />
          </button>
          <div className="hidden items-center gap-2 rounded-full border border-white/[0.12] bg-white/[0.03] px-3 py-1.5 sm:flex">
            <span className="h-1.5 w-1.5 rounded-full bg-white shadow-[0_0_10px_rgba(255,255,255,0.7)]" />
            <span className="text-xs font-semibold tabular-nums text-white">{formatNumber(credits)}</span>
            <span className="text-xs text-zinc-500">credits</span>
          </div>
          <div className="hidden sm:block">
            <GhostButton size="sm" onClick={() => openAuth("signin")}>
              {user ? user.name.split(" ")[0] : "Sign In / Sign Up"}
            </GhostButton>
          </div>
          <div className="hidden sm:block">
            <GhostButton size="sm" href="/studio">
              Launch Studio
            </GhostButton>
          </div>
          <button
            type="button"
            className="grid h-9 w-9 place-items-center rounded-full border border-white/10 text-silver lg:hidden"
            onClick={() => setMenuOpen((open) => !open)}
            aria-label="Toggle navigation"
          >
            <span className="text-lg leading-none">≡</span>
          </button>
        </div>
      </div>

      {menuOpen ? (
        <div className="border-t border-white/[0.08] bg-black/95 px-4 py-4 lg:hidden">
          <form onSubmit={submitSearch} className="mb-4 md:hidden">
            <div className="relative">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="We can do what the blue genie can't do"
                aria-label="Search BLACK GHOST"
                className="ghost-input h-10 pl-11 text-xs"
              />
            </div>
          </form>
          <div className="flex flex-col gap-3">
            {LINKS.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                className="text-sm text-silver hover:text-white"
                onClick={() => setMenuOpen(false)}
              >
                {link.label}
              </Link>
            ))}
            <GhostButton size="sm" onClick={() => openAuth("signin")}>
              Sign In / Sign Up
            </GhostButton>
            <GhostButton size="sm" href="/studio" onClick={() => setMenuOpen(false)}>
              Launch Studio
            </GhostButton>
          </div>
        </div>
      ) : null}
    </header>
  );
}
