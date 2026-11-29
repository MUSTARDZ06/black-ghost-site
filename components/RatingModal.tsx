"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Star, X } from "lucide-react";
import { useEffect, useState } from "react";
import { useApp } from "@/components/AppProvider";

const LABELS = ["Poor", "Fair", "Good", "Great", "Exceptional"];

export function RatingModal() {
  const { ratingOpen, closeRating, notify } = useApp();
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [feedback, setFeedback] = useState("");

  useEffect(() => {
    if (!ratingOpen) return;
    setRating(0);
    setHover(0);
    setFeedback("");
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeRating();
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [ratingOpen, closeRating]);

  const preview = hover || rating;

  const submit = () => {
    if (!rating) return;
    closeRating();
    notify("Thank you for rating BLACK GHOST.");
  };

  return (
    <AnimatePresence>
      {ratingOpen ? (
        <motion.div
          className="fixed inset-0 z-[70] grid place-items-center bg-black/80 px-4 backdrop-blur-xl"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={closeRating}
        >
          <motion.div
            className="glass w-full max-w-md rounded-3xl p-8 shadow-glass"
            role="dialog"
            aria-modal="true"
            aria-labelledby="rating-title"
            aria-describedby="rating-description"
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 8 }}
            transition={{ duration: 0.25 }}
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-[11px] uppercase tracking-[0.35em] text-zinc-500">Your verdict</p>
                <h2 id="rating-title" className="mt-2 font-display text-2xl tracking-wide">
                  Rate BLACK GHOST
                </h2>
              </div>
              <button
                type="button"
                onClick={closeRating}
                className="text-zinc-500 transition-colors hover:text-white"
                aria-label="Close rating dialog"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <p id="rating-description" className="mt-3 text-sm text-silver">
              How close did we get to cinema? Your rating shapes every future release.
            </p>

            <div
              className="mt-8 flex items-center justify-center gap-1.5"
              role="group"
              aria-label="Five star rating"
              onMouseLeave={() => setHover(0)}
            >
              {[1, 2, 3, 4, 5].map((value) => (
                <motion.button
                  key={value}
                  type="button"
                  whileTap={{ scale: 0.88 }}
                  aria-label={`${value} star${value === 1 ? "" : "s"} — ${LABELS[value - 1]}`}
                  aria-pressed={rating === value}
                  onMouseEnter={() => setHover(value)}
                  onFocus={() => setHover(value)}
                  onBlur={() => setHover(0)}
                  onClick={() => setRating(value)}
                  className="grid h-12 w-12 place-items-center rounded-xl border border-transparent transition-colors hover:border-white/10 hover:bg-white/[0.05] focus-visible:outline focus-visible:outline-1 focus-visible:outline-white"
                >
                  <Star
                    className={`h-7 w-7 transition-colors ${value <= preview ? "fill-white text-white" : "text-zinc-600"}`}
                    strokeWidth={1.4}
                  />
                </motion.button>
              ))}
            </div>

            <p className="mt-3 text-center text-xs uppercase tracking-[0.22em] text-zinc-500">
              {preview ? LABELS[preview - 1] : "Select a rating"}
            </p>

            <label className="mt-7 block text-xs uppercase tracking-widest text-zinc-500" htmlFor="rating-feedback">
              Feedback <span className="normal-case tracking-normal text-zinc-600">(optional)</span>
            </label>
            <textarea
              id="rating-feedback"
              className="ghost-input ghost-scroll mt-2 min-h-[96px] resize-none px-4 py-3 text-sm"
              placeholder="Tell us what felt magical, or what needs sharpening..."
              aria-label="Optional feedback"
              value={feedback}
              onChange={(event) => setFeedback(event.target.value)}
            />

            <button
              type="button"
              onClick={submit}
              disabled={!rating}
              className="mt-6 h-11 w-full rounded-full border border-white bg-white text-sm font-semibold tracking-wide text-black transition-colors hover:bg-zinc-200 disabled:cursor-not-allowed disabled:border-white/15 disabled:bg-white/10 disabled:text-zinc-500"
            >
              Submit rating
            </button>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
