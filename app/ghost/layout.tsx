import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "GHOST",
  robots: { index: false, follow: false },
  manifest: "/ghost-manifest.json",
};

export default function GhostLayout({ children }: { children: React.ReactNode }) {
  return children;
}
