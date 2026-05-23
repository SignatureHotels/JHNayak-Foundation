/**
 * F6 — Share report email relay + upload hardening (visible policy for review / pentest).
 * Recipients: any RFC-valid email (product); abuse mitigated by auth + DTO bounds + PDF-only + size cap.
 */
export const SHARE_REPORT_MAX_FILE_BYTES = 5 * 1024 * 1024; // 5 MiB

/** MIME types accepted as PDF uploads (strict allowlist). */
export const SHARE_REPORT_ALLOWED_PDF_MIMES = [
  'application/pdf',
  'application/x-pdf',
] as const;

/** Some clients send PDF bytes as octet-stream; then filename must end with .pdf */
export const SHARE_REPORT_OCTET_STREAM = 'application/octet-stream';
