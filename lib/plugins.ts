export const PLUGINS = [
  { id: "4k-upscaler", name: "4K Upscaler", description: "Cinematic detail recovery" },
  { id: "voice-cloner", name: "Voice Cloner", description: "Match a signature voice" },
  { id: "lip-sync-pro", name: "Lip-Sync Pro", description: "Frame-accurate dialogue" },
  { id: "cinema-color-grader", name: "Cinema Color Grader", description: "Film-stock grade engine" },
  { id: "object-remover", name: "Object Remover", description: "Clean any frame instantly" },
  { id: "script-writer", name: "Script Writer", description: "Directorial scene drafting" },
] as const;

export type PluginId = (typeof PLUGINS)[number]["id"];

export type PluginState = Record<PluginId, boolean>;

export const DEFAULT_PLUGINS: PluginState = {
  "4k-upscaler": true,
  "voice-cloner": false,
  "lip-sync-pro": true,
  "cinema-color-grader": true,
  "object-remover": false,
  "script-writer": true,
};

export function isPluginId(value: string): value is PluginId {
  return (PLUGINS as readonly { id: string }[]).some((plugin) => plugin.id === value);
}
