function hashString(value: string): number {
  let hash = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return Math.abs(hash);
}

export function cinematicArtUrl(
  prompt: string,
  width: number,
  height: number,
  seed = 0,
): string {
  const hash = hashString(`${prompt}:${seed}`);
  const haze = 58 + (hash % 32);
  const horizon = height * (0.48 + (hash % 11) / 100);
  const skyline = Array.from({ length: 9 }, (_, index) => {
    const segment = width / 8;
    const x = index * segment - segment * 0.15;
    const peak = horizon - height * (0.05 + ((hash >> (index % 8)) % 17) / 100);
    return `M ${x} ${height} L ${x} ${peak} L ${x + segment * 0.62} ${peak - height * 0.03} L ${x + segment} ${height} Z`;
  }).join(" ");
  const beams = Array.from({ length: 3 }, (_, index) => {
    const x = width * (0.18 + index * 0.29);
    return `<g transform="rotate(${-16 + index * 11} ${x} ${height * 0.1})" opacity="${0.06 + index * 0.02}"><rect x="${x}" y="${-height * 0.12}" width="${width * (0.05 + index * 0.015)}" height="${height * 1.3}" fill="rgba(255,255,255,0.85)" filter="url(#soft)"/></g>`;
  }).join("");

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"><defs><linearGradient id="bg" x1="0" y1="0" x2="0.2" y2="1"><stop offset="0" stop-color="#0b0b0b"/><stop offset="0.52" stop-color="#141414"/><stop offset="1" stop-color="#050505"/></linearGradient><radialGradient id="glow"><stop offset="0" stop-color="#ffffff" stop-opacity="${((haze / 255) * 0.5).toFixed(2)}"/><stop offset="1" stop-color="#ffffff" stop-opacity="0"/></radialGradient><filter id="soft"><feGaussianBlur stdDeviation="${Math.round(width * 0.025)}"/></filter><filter id="grain"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/><feComponentTransfer><feFuncA type="linear" slope="0.07"/></feComponentTransfer></filter></defs><rect width="100%" height="100%" fill="url(#bg)"/><ellipse cx="${width * 0.52}" cy="${horizon}" rx="${width * 0.6}" ry="${height * 0.42}" fill="url(#glow)" filter="url(#soft)"/>${beams}<path d="${skyline}" fill="#030303" opacity="0.9"/><path d="M0 ${horizon + height * 0.08} Q ${width * 0.35} ${horizon - height * 0.02}, ${width * 0.7} ${horizon + height * 0.11} T ${width} ${horizon + height * 0.06} L ${width} ${height} L 0 ${height} Z" fill="#020202" opacity="0.76"/><rect width="100%" height="100%" filter="url(#grain)" opacity="0.6"/><text x="${width * 0.04}" y="${height * 0.93}" font-family="Arial, sans-serif" font-size="${Math.round(width * 0.015)}" letter-spacing="${Math.round(width * 0.006)}" fill="rgba(255,255,255,0.48)">BLACK GHOST</text><text x="${width * 0.04}" y="${height * 0.965}" font-family="Arial, sans-serif" font-size="${Math.round(width * 0.011)}" letter-spacing="${Math.round(width * 0.003)}" fill="rgba(255,255,255,0.26)">CINEMATIC RENDER · ${String(hash).slice(0, 6)}</text></svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}
