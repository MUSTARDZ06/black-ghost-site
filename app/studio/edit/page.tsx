import type { Metadata } from "next";
import { EditWorkspace } from "@/components/studio/EditWorkspace";

export const metadata: Metadata = {
  title: "AI Editing — BLACK GHOST",
  description: "Inpaint, cut, remove, restyle, and upscale cinematic frames with AI Editing.",
};

export default function EditPage() {
  return <EditWorkspace />;
}
