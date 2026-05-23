/**
 * Stock dropdown / chip display: "CANONICAL_TICKER - Company name" (company optional).
 */
export function formatStockOptionLabel(
  canonicalTicker: string | null | undefined,
  companyName: string | null | undefined
): string {
  const t = (canonicalTicker ?? '').trim();
  const c = (companyName ?? '').trim();
  if (!t) return c;
  return c ? `${t} - ${c}` : t;
}
