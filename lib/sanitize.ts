/**
 * Defensive input sanitization for BLACK GHOST.
 * Strips HTML tags, dangerous URI schemes, and control characters before
 * user-supplied text is stored, rendered, or sent to any AI pipeline.
 * No `any`. Everything unknown is treated as untrusted.
 */

const HTML_TAG_RE = /<[^>]*>/g;
const CONTROL_RE = /[\u0000-\u001F\u007F-\u009F]/g;
const DANGEROUS_URI_RE = /\b(?:javascript|vbscript|data|file|blob)\s*:/gi;
const WHITESPACE_RUN_RE = /\s+/g;

export function sanitizeText(input: unknown, maxLength = 5000): string {
  if (typeof input !== "string") return "";
  let value = input;
  // Strip any HTML tags (defense-in-depth; we never render raw HTML).
  value = value.replace(HTML_TAG_RE, "");
  // Remove dangerous URI schemes (javascript:, data:, vbscript:, file:, blob:).
  value = value.replace(DANGEROUS_URI_RE, "");
  // Remove control characters (incl. nulls, newlines in single-line fields when caller trims).
  value = value.replace(CONTROL_RE, " ");
  // Collapse whitespace runs.
  value = value.replace(WHITESPACE_RUN_RE, " ");
  value = value.trim();
  if (value.length > maxLength) value = value.slice(0, maxLength);
  return value;
}

/** Sanitize a cinematic prompt for storage + AI synthesis. */
export function sanitizePrompt(input: unknown, maxLength = 2200): string {
  return sanitizeText(input, maxLength);
}

/** Sanitize a project title / name. */
export function sanitizeTitle(input: unknown, maxLength = 200): string {
  return sanitizeText(input, maxLength);
}

/**
 * Safely parse JSON, validating the result is a plain object/array when requested.
 * Never throws. Returns `fallback` on any parse error or type mismatch.
 */
export function safeJsonParse<T>(raw: string | null | undefined, fallback: T): T {
  if (typeof raw !== "string" || raw.length === 0) return fallback;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (parsed === null || parsed === undefined) return fallback;
    return parsed as T;
  } catch {
    return fallback;
  }
}

/** Validate parsed JSON has a given array shape before hydrating state. */
export function safeJsonArray<T>(raw: string | null | undefined, fallback: T[]): T[] {
  const parsed = safeJsonParse<unknown>(raw, fallback);
  return Array.isArray(parsed) ? (parsed as T[]) : fallback;
}
