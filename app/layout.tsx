import { Cinzel, Plus_Jakarta_Sans } from "next/font/google";
import type { Metadata } from "next";
import { AppProvider } from "@/components/AppProvider";
import { GlobalOverlays } from "@/components/GlobalOverlays";
import { SidebarRail } from "@/components/SidebarRail";
import { Spotlight } from "@/components/ui/Spotlight";
import { MotionConfig } from "framer-motion";
import "./globals.css";
import { cn } from "@/lib/utils";

const cinzel = Cinzel({
  subsets: ["latin"],
  variable: "--font-cinzel",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
});

export const metadata: Metadata = {
  title: "BLACK GHOST — Turn Imagination Into Cinema",
  description:
    "Generate cinematic AI video and images in seconds. Direct every frame with luxury presets, camera controls, and instant HD downloads.",
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"),
  openGraph: {
    title: "BLACK GHOST — Turn Imagination Into Cinema",
    description: "The luxury AI video and image studio.",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={cn(cinzel.variable, jakarta.variable, "font-sans")}>
      <body className="min-h-screen bg-void font-sans text-white antialiased">
        <AppProvider>
          <MotionConfig transition={{ type: "spring", stiffness: 320, damping: 24, mass: 0.6 }}>
            <SidebarRail />
            <div className="min-h-screen pl-0 pt-14 xl:pl-[var(--rail-width,220px)] xl:pt-0">
              {children}
            </div>
            <GlobalOverlays />
            <Spotlight />
          </MotionConfig>
        </AppProvider>
      </body>
    </html>
  );
}
