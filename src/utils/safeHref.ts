const SAFE_PROTOCOLS = new Set(["http:", "https:", "mailto:", "tel:"]);

/**
 * Canonicalize an anchor target only when its protocol is safe to navigate to.
 * Returns null for javascript:, data:, blob:, file:, relative, or invalid URLs.
 */
export const toSafeHref = (raw: string): string | null => {
  const trimmed = raw.trim();
  if (!trimmed) return null;

  try {
    const url = new URL(trimmed);
    return SAFE_PROTOCOLS.has(url.protocol) ? url.href : null;
  } catch {
    return null;
  }
};
