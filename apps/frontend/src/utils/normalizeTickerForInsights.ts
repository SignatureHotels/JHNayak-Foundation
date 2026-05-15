export const normalizeTickerForInsights = (value?: string) => {
  if (!value) return '';
  // Keep frontend normalization generic. Country/provider-specific symbol mapping
  // should be resolved by backend metadata/lookup, not hardcoded in UI.
  return value.trim().toUpperCase();
};

