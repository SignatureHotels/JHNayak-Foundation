const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080';

/**
 * Resolve CMS media paths for display.
 * - `/uploads/...` → API host
 * - `/assets/...` → same-origin frontend public folder
 * - absolute http(s) URLs unchanged
 */
export function resolveMediaUrl(src: string | undefined | null): string {
  if (!src) return '';
  if (/^https?:\/\//i.test(src)) return src;
  if (src.startsWith('/uploads/')) {
    return `${API_URL.replace(/\/$/, '')}${src}`;
  }
  return src;
}
