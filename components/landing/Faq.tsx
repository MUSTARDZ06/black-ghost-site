"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { useState } from "react";
import { CREDIT_COSTS, FREE_CREDITS } from "@/lib/plans";
import { Panel, SectionHeading } from "@/components/landing/shared";

const QUESTIONS = [
  {
    question: "What can I create with free credits?",
    answer: `Every new account starts with ${FREE_CREDITS} credits. An image costs ${CREDIT_COSTS.image} credits, a video costs ${CREDIT_COSTS.video}, and an edit costs ${CREDIT_COSTS.edit}, so you can explore the full directing workflow immediately.`,
  },
  {
    question: "Do I need a powerful computer?",
    answer: "No. Rendering happens in the BLACK GHOST cloud. A modern browser and a connection are enough to direct, review, and download finished frames.",
  },
  {
    question: "Can I use the output commercially?",
    answer: "Yes. Every plan includes a full commercial license for generated work. You keep the rights to the scenes you direct and ship.",
  },
  {
    question: "Which plan unlocks AI editing?",
    answer: "Ghost Pro, Ghost Studio, and Ghost Enterprise include AI Video & Image Editing. You can open the editor at /studio/edit when your plan allows it.",
  },
  {
    question: "What is 8K RAW output?",
    answer: "Ghost Studio and Ghost Enterprise can finish frames at 8K RAW resolution with recovered detail, ready for large-format delivery and grading workflows.",
  },
  {
    question: "How does the plugin marketplace work?",
    answer: "Toggle extensions on or off from the marketplace. Your preferences are saved in this browser and reused whenever you direct a scene in the studio.",
  },
  {
    question: "Is there an API for my own product?",
    answer: "Yes. Ghost Enterprise includes API access to the same generation endpoints that power the studio, served through the low-latency edge network.",
  },
  {
    question: "What if my render fails?",
    answer: "Failed generations do not consume credits. Retry the prompt from your history or ask the AI Director to rewrite it for a cleaner result.",
  },
];

export function Faq() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section id="faq" className="py-24 sm:py-32">
      <div className="mx-auto max-w-4xl px-5 sm:px-8">
        <SectionHeading eyebrow="Frequently asked" title="Questions, answered." copy="Everything you need before you direct your first frame." />
        <Panel className="mt-14 divide-y divide-white/[0.07] p-3 sm:p-5">
          {QUESTIONS.map((item, index) => {
            const isOpen = open === index;
            return (
              <div key={item.question}>
                <h3>
                  <button
                    id={`faq-question-${index}`}
                    type="button"
                    onClick={() => setOpen(isOpen ? null : index)}
                    aria-expanded={isOpen}
                    aria-controls={`faq-answer-${index}`}
                    className="flex w-full items-center justify-between gap-6 px-4 py-5 text-left text-sm text-white transition-colors hover:text-white sm:text-base"
                  >
                    <span>{item.question}</span>
                    <motion.span animate={{ rotate: isOpen ? 180 : 0 }} transition={{ duration: 0.25 }} className="shrink-0 text-zinc-500">
                      <ChevronDown className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                    </motion.span>
                  </button>
                </h3>
                <AnimatePresence initial={false}>
                  {isOpen ? (
                    <motion.div
                      id={`faq-answer-${index}`}
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
                      className="overflow-hidden"
                      role="region"
                      aria-labelledby={`faq-question-${index}`}
                    >
                      <p className="px-4 pb-6 text-sm leading-relaxed text-silver">{item.answer}</p>
                    </motion.div>
                  ) : null}
                </AnimatePresence>
              </div>
            );
          })}
        </Panel>
      </div>
    </section>
  );
}
