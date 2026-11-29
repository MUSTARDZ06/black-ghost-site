"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Lock, Mail, X } from "lucide-react";
import { useRef, useState } from "react";
import { useApp } from "@/components/AppProvider";
import { GhostButton } from "@/components/GhostButton";
import { FREE_CREDITS } from "@/lib/plans";

const SOCIAL_PROVIDERS = [
  { id: "google", label: "Google", mark: "G" },
  { id: "apple", label: "Apple", mark: "A" },
  { id: "github", label: "GitHub", mark: "GH" },
  { id: "x", label: "X", mark: "X" },
] as const;

export function AuthModal() {
  const { authOpen, authMode, closeAuth, openAuth, refresh, notify } = useApp();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [socialBusy, setSocialBusy] = useState<string | null>(null);
  const [error, setError] = useState("");
  const emailRef = useRef<HTMLInputElement>(null);

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const endpoint = authMode === "signup" ? "/api/auth/signup" : "/api/auth/signin";
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(data.error ?? "Unable to continue.");
      await refresh();
      notify(authMode === "signup" ? `Welcome to BLACK GHOST. ${FREE_CREDITS} credits added.` : "Welcome back.");
      closeAuth();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to continue.");
    } finally {
      setBusy(false);
    }
  };

  const signInWithProvider = async (provider: string) => {
    setSocialBusy(provider);
    setError("");
    try {
      const response = await fetch("/api/auth/social", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ provider }),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(data.error ?? "Unable to continue.");
      await refresh();
      notify(`Signed in with ${provider === "x" ? "X" : provider[0].toUpperCase() + provider.slice(1)}. ${FREE_CREDITS} credits ready.`);
      closeAuth();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to continue.");
    } finally {
      setSocialBusy(null);
    }
  };

  return (
    <AnimatePresence>
      {authOpen ? (
        <motion.div
          className="fixed inset-0 z-[70] grid place-items-center overflow-y-auto bg-black/85 px-4 py-8 backdrop-blur-xl"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={closeAuth}
        >
          <motion.div
            className="glass w-full max-w-lg rounded-3xl p-7 shadow-glass sm:p-8"
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 8 }}
            transition={{ duration: 0.25 }}
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-[11px] uppercase tracking-[0.35em] text-zinc-500">BLACK GHOST</p>
                <h2 className="mt-2 font-display text-2xl tracking-wide">
                  {authMode === "signup" ? "Create your account" : "Welcome back"}
                </h2>
                <p className="mt-2 text-sm text-silver">
                  {authMode === "signup"
                    ? `Start with ${FREE_CREDITS} free credits. No card required.`
                    : "Sign in to continue your cinematic work."}
                </p>
              </div>
              <button type="button" onClick={closeAuth} className="text-zinc-500 hover:text-white" aria-label="Close">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-7 grid grid-cols-2 gap-2 sm:grid-cols-3">
              {SOCIAL_PROVIDERS.map((provider) => (
                <button
                  key={provider.id}
                  type="button"
                  disabled={Boolean(socialBusy) || busy}
                  onClick={() => void signInWithProvider(provider.id)}
                  className="flex items-center justify-center gap-2 rounded-xl border border-white/[0.12] bg-white/[0.02] px-3 py-2.5 text-xs text-zinc-200 transition-colors hover:border-white/30 hover:bg-white/[0.06] hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <span className="grid h-5 min-w-5 place-items-center rounded-full border border-white/15 px-1 text-[9px] font-semibold text-white">
                    {provider.mark}
                  </span>
                  {socialBusy === provider.id ? "..." : provider.label}
                </button>
              ))}
              <button
                type="button"
                onClick={() => emailRef.current?.focus()}
                className="flex items-center justify-center gap-2 rounded-xl border border-white/[0.12] bg-white/[0.02] px-3 py-2.5 text-xs text-zinc-200 transition-colors hover:border-white/30 hover:bg-white/[0.06] hover:text-white"
              >
                <Mail className="h-3.5 w-3.5" />
                Email
              </button>
            </div>

            <div className="my-6 flex items-center gap-4">
              <span className="h-px flex-1 bg-white/[0.08]" />
              <span className="text-[10px] uppercase tracking-[0.3em] text-zinc-600">or continue with email</span>
              <span className="h-px flex-1 bg-white/[0.08]" />
            </div>

            <form className="space-y-4" onSubmit={submit}>
              {authMode === "signup" ? (
                <div>
                  <label className="mb-2 block text-xs uppercase tracking-widest text-zinc-500">Name</label>
                  <input
                    className="ghost-input px-4 py-3 text-sm"
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    placeholder="Your name"
                    autoComplete="name"
                  />
                </div>
              ) : null}
              <div>
                <label className="mb-2 block text-xs uppercase tracking-widest text-zinc-500">Email</label>
                <input
                  ref={emailRef}
                  className="ghost-input px-4 py-3 text-sm"
                  type="email"
                  required
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="you@studio.com"
                  autoComplete="email"
                />
              </div>
              <div>
                <label className="mb-2 block text-xs uppercase tracking-widest text-zinc-500">Password</label>
                <input
                  className="ghost-input px-4 py-3 text-sm"
                  type="password"
                  required
                  minLength={8}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="At least 8 characters"
                  autoComplete={authMode === "signup" ? "new-password" : "current-password"}
                />
              </div>
              {error ? <p className="text-sm text-zinc-300">{error}</p> : null}
              <GhostButton type="submit" className="w-full" disabled={busy || Boolean(socialBusy)}>
                {busy ? "Please wait..." : authMode === "signup" ? "Create account" : "Sign in"}
                {busy ? null : <ArrowRight className="h-3.5 w-3.5" />}
              </GhostButton>
            </form>

            <p className="mt-6 flex items-center justify-center gap-2 text-center text-xs text-zinc-500">
              <Lock className="h-3 w-3" />
              {authMode === "signup" ? "Already initiated?" : "New to the ghost?"}{" "}
              <button
                type="button"
                className="text-white underline underline-offset-4"
                onClick={() => openAuth(authMode === "signup" ? "signin" : "signup")}
              >
                {authMode === "signup" ? "Sign in" : "Create an account"}
              </button>
            </p>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
