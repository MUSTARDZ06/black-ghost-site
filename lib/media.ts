export function pollinationsMediaUrl(
  prompt: string,
  width: number,
  height: number,
  seed: number,
): string {
  return `https://image.pollinations.ai/prompt/${encodeURIComponent(prompt)}?width=${width}&height=${height}&seed=${seed}&model=flux&nologo=true`;
}

export function proxiedMediaUrl(url: string, download = false): string {
  const suffix = download ? "&download=1" : "";
  if (url.startsWith("data:")) return url;
  if (url.startsWith("/api/media/")) {
    return `${url}${url.includes("?") ? "&" : "?"}${download ? "download=1" : "cache=1"}`;
  }
  return `/api/media/proxy?url=${encodeURIComponent(url)}${suffix}`;
}
