"use client";

import { motion, type HTMLMotionProps } from "framer-motion";
import { forwardRef } from "react";

const SPRING = { type: "spring", stiffness: 320, damping: 24, mass: 0.6 } as const;

/**
 * Card with smooth spring-physics micro-interactions (hover lift + subtle
 * scale), built on framer-motion. Pairs with `.metallic` for crisp 1px
 * borders and inner highlights.
 */
export const SpringCard = forwardRef<HTMLDivElement, HTMLMotionProps<"div">>(function SpringCard(
  { children, className = "", transition, whileHover, whileTap, ...props },
  ref,
) {
  return (
    <motion.div
      ref={ref}
      className={`metallic ${className}`.trim()}
      transition={{ ...SPRING, ...transition }}
      whileHover={whileHover ?? { y: -4, scale: 1.01 }}
      whileTap={whileTap ?? { scale: 0.99 }}
      {...props}
    >
      {children}
    </motion.div>
  );
});
