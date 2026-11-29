"use client";

import Link from "next/link";
import type { MouseEventHandler, ReactNode } from "react";

interface GhostButtonProps {
  children: ReactNode;
  href?: string;
  onClick?: () => void;
  type?: "button" | "submit";
  disabled?: boolean;
  className?: string;
  innerClassName?: string;
  size?: "sm" | "md" | "lg";
  ariaLabel?: string;
}

const SIZES: Record<"sm" | "md" | "lg", { shell: string; inner: string }> = {
  sm: { shell: "h-9 px-4", inner: "text-xs" },
  md: { shell: "h-11 px-5", inner: "text-sm" },
  lg: { shell: "h-12 px-7", inner: "text-sm" },
};

export function GhostButton({
  children,
  href,
  onClick,
  type = "button",
  disabled = false,
  className = "",
  innerClassName = "",
  size = "md",
  ariaLabel,
}: GhostButtonProps) {
  const preset = SIZES[size];
  const shell = `ghost-shell ${preset.shell} ${className}`.trim();
  const inner = `ghost-shell__inner font-semibold tracking-wide ${preset.inner} ${innerClassName}`.trim();
  const handleClick: MouseEventHandler<HTMLElement> | undefined = onClick ? () => onClick() : undefined;

  if (href) {
    return (
      <Link href={href} className={shell} onClick={handleClick} aria-label={ariaLabel}>
        <span className={inner}>{children}</span>
      </Link>
    );
  }

  return (
    <button
      type={type}
      className={shell}
      onClick={handleClick}
      disabled={disabled}
      aria-label={ariaLabel}
    >
      <span className={inner}>{children}</span>
    </button>
  );
}
