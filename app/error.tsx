"use client";

import { useEffect } from "react";

/**
 * Dark Cinema global error boundary. No blank screens.
 * Offers a "Reset & Recover Workspace" recovery action.
 */
export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Best-effort local telemetry; never throws.
    try {
      console.error("[BLACK GHOST] runtime error boundary", error?.message ?? "unknown", error?.digest ?? "");
    } catch {
      /* no-op */
    }
  }, [error]);

  const recover = () => {
    try {
      if (typeof window !== "undefined") window.localStorage.clear();
    } catch {
      /* ignore storage errors */
    }
    reset();
    if (typeof window !== "undefined") window.location.reload();
  };

  return (
    <div className="min-h-screen bg-[#050505] text-white flex items-center justify-center px-6">
      <div className="w-full max-w-lg rounded-2xl border border-white/[0.12] bg-[#0A0A0A] p-8 text-center">
        <p className="text-[11px] uppercase tracking-[0.3em] text-zinc-500">BLACK GHOST</p>
        <h1 className="mt-3 font-display text-2xl">Something went wrong.</h1>
        <p className="mt-4 text-sm leading-relaxed text-zinc-400">
          A runtime exception occurred. Your work is safe; you can reset and recover the workspace.
        </p>
        {error?.digest ? <p className="mt-3 text-xs text-zinc-600">Reference: {error.digest}</p> : null}
        <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <button
            type="button"
            onClick={() => reset()}
            className="rounded-full border border-white/20 px-5 py-2.5 text-sm text-white hover:bg-white/10"
          >
            Try again
          </button>
          <button
            type="button"
            onClick={recover}
            className="rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-black hover:opacity-90"
          >
            Reset &amp; Recover Workspace
          </button>
        </div>
      </div>
    </div>
  );
}
