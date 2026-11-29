"use client";

import { useEffect, useRef, useState } from "react";

interface SpotlightProps {
  /** Radius of the radial spotlight in pixels. */
  size?: number;
  /** Peak opacity of the spotlight center (0–1). Keep subtle. */
  opacity?: number;
  /** Highlight color; defaults to pure white for the monochrome theme. */
  color?: string;
}

/**
 * Subtle interactive radial Spotlight that follows the mouse cursor.
 * Magic UI / Aceternity-style ambient glow, pointer-events disabled,
 * never intercepts interaction, fully monochrome by default.
 */
export function Spotlight({ size = 520, opacity = 0.07, color = "255, 255, 255" }: SpotlightProps) {
  const [pos, setPos] = useState<{ x: number; y: number }>({ x: -1000, y: -1000 });
  const frame = useRef<number | null>(null);

  useEffect(() => {
    const onMove = (event: MouseEvent) => {
      if (frame.current !== null) return;
      frame.current = window.requestAnimationFrame(() => {
        setPos({ x: event.clientX, y: event.clientY });
        frame.current = null;
      });
    };

    window.addEventListener("mousemove", onMove, { passive: true });
    return () => {
      window.removeEventListener("mousemove", onMove);
      if (frame.current !== null) window.cancelAnimationFrame(frame.current);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[9999] transition-opacity duration-300"
      style={{
        background: `radial-gradient(${size}px circle at ${pos.x}px ${pos.y}px, rgba(${color}, ${opacity}), rgba(${color}, 0) 70%)`,
      }}
    />
  );
}
