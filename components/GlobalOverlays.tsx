"use client";

import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2 } from "lucide-react";
import { useApp } from "@/components/AppProvider";
import { AuthModal } from "@/components/AuthModal";
import { CheckoutModal } from "@/components/CheckoutModal";
import { GhostAssistant } from "@/components/GhostAssistant";
import { RatingModal } from "@/components/RatingModal";

export function GlobalOverlays() {
  const { toast } = useApp();
  return (
    <>
      <AuthModal />
      <CheckoutModal />
      <RatingModal />
      <GhostAssistant />
      <AnimatePresence>
        {toast ? (
          <motion.div
            className="fixed bottom-6 left-1/2 z-[90] flex -translate-x-1/2 items-center gap-2 rounded-full border border-white/10 bg-[#0A0A0A]/95 px-5 py-3 text-sm text-white shadow-glass backdrop-blur-xl"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
          >
            <CheckCircle2 className="h-4 w-4 text-white" />
            {toast}
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
