/**
 * Strictly validates external URLs to block javascript:, data:, vbscript:,
 * and other unsafe URI schemes before rendering them in <a href> attributes.
 */
export function sanitizeExternalUrl(raw?: string | null): string | undefined {
  if (!raw || typeof raw !== 'string') return undefined;
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > 500) return undefined;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return undefined;
    }
    return parsed.toString();
  } catch {
    return undefined;
  }
}

export function isValidOptionalExternalUrl(raw: string): boolean {
  if (!raw.trim()) return true;
  return Boolean(sanitizeExternalUrl(raw));
}

/**
 * Validates portrait image sources: allows only server-hosted /api/portrait
 * endpoints or strict raster image data URLs (never SVG or arbitrary schemes).
 */
export function sanitizePortraitSrc(raw?: string | null): string {
  if (!raw || typeof raw !== 'string') return '';
  const trimmed = raw.trim();
  if (trimmed.startsWith('/api/portrait')) return trimmed;
  if (/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(trimmed)) {
    return trimmed;
  }
  return '';
}
