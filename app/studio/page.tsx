import type { Metadata } from "next";
import { StudioWorkspace } from "@/components/studio/StudioWorkspace";

export const metadata: Metadata = {
  title: "Studio — BLACK GHOST",
  description: "Direct AI video and image sequences with cinematic presets and camera controls.",
};

export default function StudioPage() {
  return <StudioWorkspace />;
}
