"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Bot, Send, Sparkles, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useApp } from "@/components/AppProvider";
import { PLUGINS } from "@/lib/plugins";

interface AssistantLink {
  label: string;
  href: string;
}

interface AssistantReply {
  text: string;
  links?: AssistantLink[];
}

interface ChatMessage extends AssistantReply {
  id: number;
  role: "user" | "assistant";
}

const SUGGESTIONS = [
  "Improve my prompt",
  "How do I remove an object?",
  "Why did generation fail?",
  "Show my plugins",
];

export function GhostAssistant() {
  const router = useRouter();
  const { assistantOpen, assistantSeed, closeAssistant, credits, planTier, canEdit, plugins } = useApp();
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 0,
      role: "assistant",
      text: "Ghost online. I tune prompts, map edits, trace credit questions, and keep your plugins in view. What are we making?",
    },
  ]);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);
  const timerRef = useRef<number | null>(null);
  const idRef = useRef(1);

  const nextId = () => idRef.current++;

  useEffect(() => {
    if (assistantOpen) setInput(assistantSeed);
  }, [assistantOpen, assistantSeed]);

  useEffect(() => {
    if (!assistantOpen) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeAssistant();
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [assistantOpen, closeAssistant]);

  useEffect(() => {
    if (!assistantOpen && timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
      setTyping(false);
    }
  }, [assistantOpen]);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  useEffect(() => {
    const list = listRef.current;
    if (list) list.scrollTop = list.scrollHeight;
  }, [messages, typing, assistantOpen]);

  const createReply = (text: string): AssistantReply => {
    const lowered = text.toLowerCase();

    if (/edit|remove|erase|upscale|retouch|clean up|object|crop/.test(lowered)) {
      return {
        text: canEdit
          ? "Upload your frame in the AI Video & Image Editor, choose Object Remover or Upscaler, brush the target area, then render a clean pass. Keep the original layer for comparison."
          : "Editing needs a Pro tier or above. You can still generate a replacement shot in the studio, or upgrade to unlock Object Remover and 4K Upscaler.",
        links: [{ label: canEdit ? "Open editor" : "See editing plans", href: canEdit ? "/studio/edit" : "/billing" }],
      };
    }

    if (lowered.includes("prompt")) {
      const detail = text
        .split(/\bprompt\b/i)[1]
        ?.replace(/^[\s:=-]+/, "")
        .replace(/[.?!]+$/, "")
        .trim();
      const subject = detail && detail.length > 3 ? detail : "a lone traveler crossing a rain-soaked street";
      return {
        text: `Try this: "${subject}, 35mm anamorphic lens, moody studio lighting, 8k photorealistic detail, shallow depth of field, subtle film grain." Lead with the subject and action, then layer lens, light, and texture.`,
        links: [{ label: "Generate in studio", href: "/studio" }],
      };
    }

    if (/credit|billing|plan|subscription|upgrade|price/.test(lowered)) {
      return {
        text: `You are on the ${planTier.charAt(0).toUpperCase() + planTier.slice(1)} tier with ${credits} credits available. Billing, top-ups, and subscription details live in one place.`,
        links: [{ label: "Open billing", href: "/billing" }],
      };
    }

    if (/plugin|extension|add-?on/.test(lowered)) {
      const enabled = PLUGINS.filter((plugin) => plugins[plugin.id]).map((plugin) => plugin.name);
      const available = PLUGINS.filter((plugin) => !plugins[plugin.id]).map((plugin) => plugin.name);
      return {
        text: `Enabled: ${enabled.length ? enabled.join(", ") : "none yet"}. Ready to switch on: ${available.length ? available.join(", ") : "everything is active"}. You can toggle them in the plugin marketplace.`,
        links: [{ label: "Browse plugins", href: "/#plugins" }],
      };
    }

    if (/fail|error|stuck|retry|timeout|not work/.test(lowered)) {
      return {
        text: "Most failed generations come from an overloaded queue, low credits, or conflicting motion instructions. Check your balance, shorten the action to one clear verb, and retry from the studio.",
        links: [
          { label: "Check credits", href: "/billing" },
          { label: "Retry in studio", href: "/studio" },
        ],
      };
    }

    return {
      text: "I can sharpen a prompt, walk you through an edit, explain credits, or list active plugins. Describe the frame you want — subject, action, lens, lighting, and motion — or pick a suggestion below.",
    };
  };

  const send = (value: string) => {
    const text = value.trim();
    if (!text || typing) return;
    setMessages((current) => [...current, { id: nextId(), role: "user", text }]);
    setInput("");
    setTyping(true);
    const reply = createReply(text);
    timerRef.current = window.setTimeout(() => {
      setMessages((current) => [...current, { id: nextId(), role: "assistant", ...reply }]);
      setTyping(false);
      timerRef.current = null;
    }, 700);
  };

  return (
    <AnimatePresence>
      {assistantOpen ? (
        <>
          <motion.div
            className="fixed inset-0 z-[74] bg-black/70 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeAssistant}
          />
          <motion.aside
            className="fixed inset-y-0 right-0 z-[75] flex w-full max-w-[440px] flex-col border-l border-white/12 bg-[#080808]/95 shadow-glass backdrop-blur-2xl"
            role="dialog"
            aria-modal="true"
            aria-labelledby="assistant-title"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 300, damping: 34 }}
          >
            <header className="flex items-start justify-between gap-4 border-b border-white/[0.08] px-6 py-5">
              <div className="flex items-center gap-3">
                <span className="grid h-10 w-10 place-items-center rounded-xl border border-white/15 bg-white/[0.04] text-white">
                  <Bot className="h-5 w-5" strokeWidth={1.5} />
                </span>
                <div>
                  <h2 id="assistant-title" className="font-display text-lg tracking-wide text-white">
                    Ghost Assistant
                  </h2>
                  <p className="mt-0.5 text-[11px] text-zinc-500">
                    Prompt troubleshooter · editing guide · support
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={closeAssistant}
                aria-label="Close Ghost Assistant"
                className="text-zinc-500 transition-colors hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </header>

            <div className="flex flex-wrap gap-2 border-b border-white/[0.08] px-6 py-4">
              {SUGGESTIONS.map((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  disabled={typing}
                  onClick={() => send(suggestion)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-white/[0.03] px-3 py-1.5 text-[11px] text-silver transition-colors hover:border-white/30 hover:bg-white/[0.08] hover:text-white disabled:opacity-40"
                >
                  <Sparkles className="h-3 w-3" strokeWidth={1.5} />
                  {suggestion}
                </button>
              ))}
            </div>

            <div ref={listRef} className="ghost-scroll flex-1 space-y-4 overflow-y-auto px-6 py-6" aria-live="polite">
              {messages.map((message) => (
                <div key={message.id} className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}>
                  <div
                    className={`max-w-[88%] rounded-2xl border px-4 py-3 text-sm leading-relaxed ${
                      message.role === "user"
                        ? "border-white bg-white text-black"
                        : "border-white/10 bg-white/[0.04] text-silver"
                    }`}
                  >
                    <p className="whitespace-pre-wrap">{message.text}</p>
                    {message.links?.map((link) => (
                      <button
                        key={link.href}
                        type="button"
                        onClick={() => {
                          closeAssistant();
                          router.push(link.href);
                        }}
                        className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-white/20 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-white hover:text-black"
                      >
                        {link.label}
                        <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.6} />
                      </button>
                    ))}
                  </div>
                </div>
              ))}
              {typing ? (
                <div className="flex items-center gap-1.5 px-1" aria-label="Ghost Assistant is typing">
                  {[0, 1, 2].map((index) => (
                    <motion.span
                      key={index}
                      className="h-1.5 w-1.5 rounded-full bg-white"
                      animate={{ opacity: [0.25, 1, 0.25] }}
                      transition={{ duration: 0.9, repeat: Infinity, delay: index * 0.15 }}
                    />
                  ))}
                </div>
              ) : null}
            </div>

            <form
              className="border-t border-white/[0.08] p-4"
              onSubmit={(event) => {
                event.preventDefault();
                send(input);
              }}
            >
              <div className="flex items-end gap-2 rounded-2xl border border-white/12 bg-white/[0.03] p-2 transition-colors focus-within:border-white/45">
                <input
                  value={input}
                  onChange={(event) => setInput(event.target.value)}
                  placeholder="Ask about prompts, edits, credits, or plugins..."
                  aria-label="Message Ghost Assistant"
                  className="min-w-0 flex-1 bg-transparent px-2 py-2 text-sm text-white outline-none placeholder:text-zinc-600"
                />
                <button
                  type="submit"
                  disabled={!input.trim() || typing}
                  aria-label="Send message"
                  className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-white bg-white text-black transition-colors hover:bg-zinc-200 disabled:cursor-not-allowed disabled:border-white/10 disabled:bg-white/10 disabled:text-zinc-500"
                >
                  <Send className="h-4 w-4" strokeWidth={1.6} />
                </button>
              </div>
            </form>
          </motion.aside>
        </>
      ) : null}
    </AnimatePresence>
  );
}
