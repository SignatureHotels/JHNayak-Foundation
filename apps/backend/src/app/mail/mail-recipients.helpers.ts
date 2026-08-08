const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Parse one or many recipient emails from env / config strings.
 * Supports a single address or comma/semicolon-separated lists.
 */
export function parseMailRecipients(raw: string | undefined | null): string[] {
  const value = raw?.trim();
  if (!value) return [];

  return [
    ...new Set(
      value
        .split(/[,;]+/)
        .map((email) => email.trim().toLowerCase())
        .filter((email) => email.length > 0 && EMAIL_PATTERN.test(email))
    ),
  ];
}

export function normalizeMailRecipients(to: string | string[]): string[] {
  if (Array.isArray(to)) {
    return parseMailRecipients(to.join(','));
  }
  return parseMailRecipients(to);
}
