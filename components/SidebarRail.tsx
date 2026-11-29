"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  Bell,
  Blocks,
  Bot,
  Clapperboard,
  CreditCard,
  Equal,
  FolderClock,
  Home,
  LogIn,
  LogOut,
  Moon,
  Plus,
  Settings,
  Star,
  WandSparkles,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { useApp } from "@/components/AppProvider";

const STORAGE_KEY = "bg_sidebar_expanded";

interface RailActionProps {
  label: string;
  icon: ReactNode;
  expanded: boolean;
  href?: string;
  onClick?: () => void;
  active?: boolean;
  badge?: string;
}

function RailAction({ label, icon, expanded, href, onClick, active = false, badge }: RailActionProps) {
  const className = [
    "group relative flex h-11 w-full items-center rounded-xl border px-[13px] transition-colors",
    expanded ? "gap-3" : "justify-center",
    active
      ? "border-white/25 bg-white/[0.1] text-white"
      : "border-transparent text-zinc-400 hover:border-white/10 hover:bg-white/[0.05] hover:text-white",
  ].join(" ");

  const content = (
    <>
      <span className="relative grid h-5 w-5 shrink-0 place-items-center">{icon}</span>
      <AnimatePresence initial={false}>
        {expanded ? (
          <motion.span
            className="min-w-0 flex-1 overflow-hidden whitespace-nowrap text-[13px] font-medium tracking-wide"
            initial={{ opacity: 0, width: 0 }}
            animate={{ opacity: 1, width: "auto" }}
            exit={{ opacity: 0, width: 0 }}
            transition={{ duration: 0.18 }}
          >
            {label}
          </motion.span>
        ) : null}
      </AnimatePresence>
      {badge && expanded ? (
        <span className="shrink-0 rounded border border-white/25 bg-white/10 px-1.5 py-0.5 text-[9px] font-semibold tracking-[0.12em] text-white">
          {badge}
        </span>
      ) : null}
      <span className="pointer-events-none absolute left-[calc(100%+12px)] top-1/2 z-[80] -translate-y-1/2 whitespace-nowrap rounded-lg border border-white/10 bg-black/95 px-3 py-1.5 text-xs text-white opacity-0 shadow-glass backdrop-blur-xl transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100">
        {label}
        {badge ? ` · ${badge}` : ""}
      </span>
    </>
  );

  if (href) {
    return (
      <Link className={className} href={href} title={label} aria-label={label} aria-current={active ? "page" : undefined}>
        {content}
      </Link>
    );
  }

  return (
    <button
      type="button"
      className={className}
      title={label}
      aria-label={label}
      onClick={onClick}
    >
      {content}
    </button>
  );
}

function BrandEmblem({ size = 40 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" fill="none" aria-hidden="true">
      <path d="M20 2.5 35.2 11.25v17.5L20 37.5 4.8 28.75v-17.5L20 2.5Z" stroke="currentColor" strokeWidth="1.2" />
      <path d="M20 8.5 30.25 14.5v11L20 31.5 9.75 25.5v-11L20 8.5Z" stroke="currentColor" strokeOpacity="0.35" strokeWidth="1" />
      <path d="M14.5 15.5v9h4.4M14.5 20h3.7" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
      <path d="M22 24.5c3.1 1 4.9-.7 4.9-2.6 0-3.7-6.3-1.8-6.3-6.1 0-2.1 1.9-3.5 4.8-2.6" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

interface SettingsPopoverProps {
  onClose: () => void;
  className?: string;
}

function SettingsPopover({ onClose, className = "" }: SettingsPopoverProps) {
  const { user, signOut, openAuth, notify } = useApp();

  return (
    <motion.div
      className={`w-60 rounded-2xl border border-white/12 bg-[#080808]/95 p-2 shadow-glass backdrop-blur-2xl ${className}`}
      initial={{ opacity: 0, y: 8, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 6, scale: 0.98 }}
      transition={{ duration: 0.18 }}
      role="menu"
      aria-label="Settings"
    >
      <div className="flex items-center gap-3 rounded-xl px-3 py-2.5">
        <Moon className="h-4 w-4 text-zinc-400" strokeWidth={1.5} />
        <div className="min-w-0">
          <p className="text-xs font-semibold text-white">Appearance</p>
          <p className="text-[11px] text-zinc-500">Noir monochrome · locked</p>
        </div>
      </div>
      <button
        type="button"
        role="menuitem"
        className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-xs text-zinc-300 transition-colors hover:bg-white/[0.06] hover:text-white"
        onClick={() => {
          notify("Tip: describe subject, lens, light, and motion for stronger prompts.");
          onClose();
        }}
      >
        <Bell className="h-4 w-4 text-zinc-400" strokeWidth={1.5} />
        Studio tip
      </button>
      {user ? (
        <button
          type="button"
          role="menuitem"
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-xs text-zinc-300 transition-colors hover:bg-white/[0.06] hover:text-white"
          onClick={() => {
            void signOut()
              .then(() => notify("Signed out of BLACK GHOST."))
              .catch(() => notify("Unable to sign out. Try again."));
            onClose();
          }}
        >
          <LogOut className="h-4 w-4 text-zinc-400" strokeWidth={1.5} />
          Sign out
        </button>
      ) : (
        <button
          type="button"
          role="menuitem"
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-xs text-zinc-300 transition-colors hover:bg-white/[0.06] hover:text-white"
          onClick={() => {
            openAuth("signin");
            onClose();
          }}
        >
          <LogIn className="h-4 w-4 text-zinc-400" strokeWidth={1.5} />
          Sign in
        </button>
      )}
    </motion.div>
  );
}

function MobileAction({ label, onClick, children }: { label: string; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      onClick={onClick}
      className="grid h-9 w-9 place-items-center rounded-xl border border-white/10 text-zinc-300 transition-colors hover:border-white/25 hover:bg-white/[0.06] hover:text-white"
    >
      {children}
    </button>
  );
}

export function SidebarRail() {
  const pathname = usePathname();
  const router = useRouter();
  const { openAssistant, openRating, notify } = useApp();
  const [expanded, setExpanded] = useState(true);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const settingsRef = useRef<HTMLDivElement>(null);
  const mobileSettingsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      if (stored !== null) setExpanded(stored === "true");
    } catch {
      return;
    }
  }, []);

  useEffect(() => {
    document.documentElement.style.setProperty("--rail-width", expanded ? "220px" : "60px");
    return () => {
      document.documentElement.style.removeProperty("--rail-width");
    };
  }, [expanded]);

  useEffect(() => {
    if (!settingsOpen) return;
    const closeOnOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      if (!settingsRef.current?.contains(target) && !mobileSettingsRef.current?.contains(target)) {
        setSettingsOpen(false);
      }
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSettingsOpen(false);
    };
    document.addEventListener("mousedown", closeOnOutside);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("mousedown", closeOnOutside);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [settingsOpen]);

  const toggleExpanded = () => {
    setExpanded((current) => {
      const next = !current;
      try {
        window.localStorage.setItem(STORAGE_KEY, String(next));
      } catch {
        return next;
      }
      return next;
    });
  };

  const openPlugins = () => {
    if (pathname === "/") {
      document.getElementById("plugins")?.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    openAssistant("Tell me about the plugins and extensions available in BLACK GHOST.");
  };

  const openVault = () => {
    notify("Opening your creations vault");
    router.push("/studio");
  };

  const isActive = (href: string) => pathname === href;

  return (
    <>
      <motion.aside
        aria-label="Workspace navigation"
        className="fixed inset-y-0 left-0 z-[60] hidden h-screen flex-col border-r border-white/[0.08] bg-[#070707]/95 px-2.5 py-5 backdrop-blur-2xl xl:flex"
        initial={false}
        animate={{ width: expanded ? 220 : 60 }}
        transition={{ type: "spring", stiffness: 320, damping: 34 }}
      >
        <div className={`mb-4 flex px-0.5 ${expanded ? "flex-row items-center justify-between" : "flex-col items-center gap-2"}`}>
          <Link href="/" title="BLACK GHOST home" aria-label="BLACK GHOST home" className="grid h-10 w-10 shrink-0 place-items-center text-white transition-opacity hover:opacity-70">
            <BrandEmblem />
          </Link>
          <button
            type="button"
            title={expanded ? "Collapse sidebar" : "Expand sidebar"}
            aria-label={expanded ? "Collapse sidebar" : "Expand sidebar"}
            aria-expanded={expanded}
            onClick={toggleExpanded}
            className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-white/10 text-zinc-400 transition-colors hover:border-white/25 hover:bg-white/[0.05] hover:text-white"
          >
            <Equal className="h-4 w-4" strokeWidth={1.6} />
          </button>
        </div>

        <div className="mb-3">
          <RailAction
            label="New Creation"
            icon={<Plus className="h-[18px] w-[18px]" strokeWidth={1.6} />}
            expanded={expanded}
            onClick={() => router.push("/studio")}
          />
        </div>
        <div className="mb-4 h-px bg-white/[0.08]" />

        <nav className="flex flex-1 flex-col gap-1.5" aria-label="Primary navigation">
          <RailAction
            label="Home / Explore"
            icon={<Home className="h-[18px] w-[18px]" strokeWidth={1.5} />}
            href="/"
            expanded={expanded}
            active={isActive("/")}
          />
          <RailAction
            label="AI Video & Image Studio"
            icon={<Clapperboard className="h-[18px] w-[18px]" strokeWidth={1.5} />}
            href="/studio"
            expanded={expanded}
            active={isActive("/studio")}
          />
          <RailAction
            label="AI Video & Image Editor"
            icon={<WandSparkles className="h-[18px] w-[18px]" strokeWidth={1.5} />}
            href="/studio/edit"
            expanded={expanded}
            active={isActive("/studio/edit")}
            badge="PRO"
          />
          <RailAction
            label="Plugins & Extensions"
            icon={<Blocks className="h-[18px] w-[18px]" strokeWidth={1.5} />}
            expanded={expanded}
            onClick={openPlugins}
          />
          <RailAction
            label="History Vault"
            icon={<FolderClock className="h-[18px] w-[18px]" strokeWidth={1.5} />}
            expanded={expanded}
            onClick={openVault}
          />
          <RailAction
            label="Rate BLACK GHOST"
            icon={<Star className="h-[18px] w-[18px]" strokeWidth={1.5} />}
            expanded={expanded}
            onClick={openRating}
          />
          <RailAction
            label="AI Support & Prompt Troubleshooter"
            icon={<Bot className="h-[18px] w-[18px]" strokeWidth={1.5} />}
            expanded={expanded}
            onClick={() => openAssistant()}
          />
        </nav>

        <div className="mt-4 space-y-1.5 border-t border-white/[0.08] pt-4">
          <RailAction
            label="Billing & Subscription"
            icon={<CreditCard className="h-[18px] w-[18px]" strokeWidth={1.5} />}
            href="/billing"
            expanded={expanded}
            active={isActive("/billing")}
          />
          <div className="relative" ref={settingsRef}>
            <RailAction
              label="Settings"
              icon={<Settings className="h-[18px] w-[18px]" strokeWidth={1.5} />}
              expanded={expanded}
              active={settingsOpen}
              onClick={() => setSettingsOpen((open) => !open)}
            />
            <AnimatePresence>
              {settingsOpen ? (
                <SettingsPopover
                  onClose={() => setSettingsOpen(false)}
                  className="absolute bottom-[calc(100%+10px)] left-0 z-[85]"
                />
              ) : null}
            </AnimatePresence>
          </div>
        </div>
      </motion.aside>

      <div className="fixed inset-x-0 top-0 z-[60] flex h-14 items-center justify-between border-b border-white/[0.08] bg-[#070707]/95 px-4 backdrop-blur-2xl xl:hidden">
        <Link href="/" aria-label="BLACK GHOST home" className="flex items-center gap-2 text-white">
          <BrandEmblem size={28} />
          <span className="font-display text-[11px] font-semibold tracking-[0.22em]">BLACK GHOST</span>
        </Link>
        <div className="flex items-center gap-1.5">
          <MobileAction label="New Creation" onClick={() => router.push("/studio")}>
            <Plus className="h-4 w-4" strokeWidth={1.6} />
          </MobileAction>
          <MobileAction label="Ghost Assistant" onClick={() => openAssistant()}>
            <Bot className="h-4 w-4" strokeWidth={1.5} />
          </MobileAction>
          <MobileAction label="Rate BLACK GHOST" onClick={openRating}>
            <Star className="h-4 w-4" strokeWidth={1.5} />
          </MobileAction>
          <div className="relative" ref={mobileSettingsRef}>
            <MobileAction label="Settings" onClick={() => setSettingsOpen((open) => !open)}>
              {settingsOpen ? <X className="h-4 w-4" strokeWidth={1.5} /> : <Settings className="h-4 w-4" strokeWidth={1.5} />}
            </MobileAction>
            <AnimatePresence>
              {settingsOpen ? (
                <SettingsPopover
                  onClose={() => setSettingsOpen(false)}
                  className="absolute right-0 top-[calc(100%+10px)] z-[85]"
                />
              ) : null}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </>
  );
}
