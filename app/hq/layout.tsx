import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "FOUNDERS VAULT — BLACK GHOST",
  description: "Private co-founder command center. Not indexed.",
  robots: { index: false, follow: false, nocache: true },
};

export default function HqLayout({ children }: { children: React.ReactNode }) {
  return <div className="min-h-screen bg-[#050505] text-white">{children}</div>;
}
